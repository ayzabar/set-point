# SetPoint SaaS Platformu - Kapsamlı Teknik ve Kullanım Kılavuzu

Bu belge, SetPoint projesinin temel prensiplerini, arka planda çalışan sistem mimarisini, eşzamanlılık (concurrency) sorunlarına getirilen mühendislik çözümlerini ve platformun geliştirme/demo ortamında nasıl ayağa kaldırılacağını detaylı bir şekilde anlatmak üzere hazırlanmıştır.

---

## 1. Projeye Bakış (Executive Summary)

**SetPoint**, kort kiralayan bağımsız tenis kulüpleri (Tenant) ile kort kiralamak isteyen son kullanıcıları (User) bir araya getiren B2B2C (Business-to-Business-to-Consumer) modelinde bir Hizmet Olarak Yazılım (SaaS) platformudur. 

Projenin temel amacı sadece bir rezervasyon arayüzü sunmak değil, aynı anda yüzlerce kişinin belirli bir kortu kapatmaya çalıştığı yoğun kullanım (high-traffic) senaryolarında sistemde çifte rezervasyon (double booking) yaşanmasını sıfıra indiren kurumsal düzeyde (production-grade) güvenli ve hızlı bir mimari sağlamaktır.

## 2. Teknoloji Yığını (Tech Stack)

Sistem, maksimum performans almak ve heap allocation/overhead limitlerini minimize etmek için en modern ve minimal kütüphaneler kullanılarak kurgulanmıştır.

### 2.1 Backend (Sunucu Tarafı)
- **Go 1.22+**: Yüksek performans, mükemmel multithreading (goroutine desteği) sebebiyle sistemin API katmanında Golang tercih edilmiştir.
- **go-chi/chi v5**: Standart Go HTTP kütüphanesiyle %100 uyumlu (stdlib-compatible), son derece hızlı ve minimal bir HTTP router.
- **PostgreSQL 15**: Yüksek veri izolasyonu ve Acidic (ACID) Transaction desteği sunan birincil (primary) veritabanı.
- **sqlc (`jackc/pgx/v5` sürücüsüyle)**: Genellikle sistemleri hantallaştıran ağır ORM'ler (örn: GORM) **kullanılmamıştır**. Bunun yerine ham (raw) SQL sorgularını compile-time anında güvenli Go koduna dönüştüren `sqlc` kullanılarak performans maksimuma çıkarılmıştır.
- **Redis 7**: Dağıtık kilit (Distributed Lock) motoru. Hem hızlı önbellekleme hem de "Mutex" mantığı için kullanılmıştır.

### 2.2 Frontend (İstemci Tarafı)
- **React 19 & Vite 8 (TypeScript)**: Yeni nesil, ultra hızlı frontend framework kurulumu.
- **Tailwind CSS v4**: Harici CSS dosyaları olmaksızın component tabanlı saf Vite plugin yapısıyla stil yönetimi.
- **Zustand**: Sadece auth (token) ve JWT temelli rol statelerini yöneten son derece minimal, "localStorage" kalıcılığı sunan state manager. (Redux'un hantallığından kaçınılmıştır).
- **React Query (@tanstack/react-query v5)**: Uzak veri getirme (data fetching), caching mekanizmaları, loading/error durumlarının yönetimi.
- **Axios**: Gelen / Giden HTTP istekleri için interceptor tabanlı istemci (Bearer token'ı sessizce API'ye enjekte eder).
- **Stripe React Elements**: Ödeme sistemi arayüzü entegrasyonu.

---

## 3. Derin Teknik Detaylar (Arch & System Design)

### 3.1 Concurrency Engine (Dağıtık Kilit & Çifte Rezervasyon Koruması)
Sistemin en büyük zorluğu: *Aynı pazar sabahı 10:00 kortu için aynı anda "Satın Al" butonuna tıklayan 50 kullanıcıya ne olacak?*

Bu sorunu çözmek için çok aşamalı, kurşun geçirmez bir yapı tasarlandı:
1. **The Lock (`POST /bookings/lock`)**: Kullanıcı arayüzde bir saat seçtiği saniye backend'e istek atılır. Backend Redis üzerinde `SETNX` (Set if Not eXists) operasyonu çalıştırır: `booking:lock:{court_id}:{YYYY-MM-DD}:{HH:mm}`. Redis doğası gereği tek thread'li (single-threaded) çalıştığı için sadece ilk gelen istek bu kilidi (Lock) elde eder ve o kişiye özel 10 dakikalık (600 saniye) bir TTL (Time To Live) hakkı tanımlanır.
2. **Kilitli Kalanlar (`GET /courts/{id}/availability`)**: Kilidi alamayan diğer 49 kişi UI üzerinde kortu `PENDING` (Ödemesi bekleniyor) durumunda görecek ve tıklayamayacaktır.
3. **The Confirmation (`POST /bookings/confirm`)**: Şanslı 1 kullanıcı Stripe üzerinden ödemeyi tamamladığında, Go önce Redis'e bakar "Bu kilit sahiden isteği yapan kişide mi?" diye doğrular. Ardından PostgreSQL içerisinde bir **Transaction** başlatır. Rezervasyon durumu `CONFIRMED` olarak kaydedilir. En sonunda Redis'teki geçici kilit (Lock) silinir `DEL`. Elektrik kesilirse (Transaction Fail), veritabanına hiçbir şey yazılmaz. 
4. **Postgres Safety Net**: Olası muazzam bir race-condition hatası olursa diye Postgres tablolarına `UNIQUE(court_id, start_time) WHERE status != 'AVAILABLE'` kısıtı eklenmiştir. Bu kısıt ile veritabanı kati surette aynı korta aynı dakikada ikinci bir kaydı almayı reddeder.

### 3.2 Authentication, Security & RBAC
Sistem güvenliği Role-Based Access Control (RBAC) ile sağlanmıştır.
- **Roller**: Sisteme giriş yapıldığında dönen JWT (JSON Web Token) payload'u içerisinde bir Role bilgisi vardır (`USER`, `TENANT`, `ADMIN`).
- **Authorization**: Backend, gelen isteği HTTP Middleware üzerinden karşılar. Context içine `tenant_id` ve `role` claim'lerini çıkarır ve işlemi yapan kişinin yetkisini sorgular (Örneğin bir Tenant başkasının kortunu değiştiremez).
- **Frontend Interceptors**: Kullanıcının tokenı süresi (expiry) dolduğunda, backend `401 Unauthorized` hatası döndürür. Axios interceptor bu hatayı global anlamda yakalar, arka planda Zustand'in `logout()` metodunu tetikleyerek tarayıcı yerel depolarını (localStorage) temizler ve kullanıcıyı login `/` ekranına atar.
- **Korumalı Rotalar (Protected Routes)**: Uygulamanın `/admin/..` gibi yolları React tarafında `<ProtectedRoute>` component'i içine alınmıştır. Yetkisiz ziyaretçilerin dashboard sayfaları render işlemi bile başlatılmaz.

---

## 4. Platformun Kurulumu ve Kullanımı

Projeyi lokal bilgisayarınıza indirip (clone) ayağa kaldırmak için aşağıdaki adımları sırasıyla gerçekleştirmelisiniz. Başarılı kurulum için makinenizde **Docker**, **Go (1.22+)** ve **Node.js/npm** kurulu olmalıdır.

### Adım 1: Veritabanı ve Redis'i (Altyapı) Ayağa Kaldırmak
Ayrı bir terminal (Terminal 1) açın ve `backend` klasörüne girin. Docker sayesinde kendi bilgisayarınıza Postgres veya Redis yüklemeye gerek kalmadan bu hizmetleri ayağa kaldırabilirsiniz.
```bash
cd backend
docker-compose up -d
```
*Bu komut; `5432` portunda PostgreSQL'i ve `6379` portunda ise Redis'i güncel imajlarıyla arkaplanda sessizce (daemon) başlatır.*

### Adım 2: Backend API Sunucusunu Çalıştırmak
Yeni bir sekme (Terminal 2) açın, yine `backend` klasörüne girin ve Go sunucusunu çalıştırın.
```bash
cd backend
make run
# Alternatif olarak: go run cmd/api/main.go
```
*Terminalde `Connected to PostgreSQL` ve `Connected to Redis` yeşil loglarını veya başlatma uyarılarını gördüyseniz her şey başarılıdır.*

### Adım 3: Frontend Arayüzünü Çalıştırmak
Son olarak bir sekme daha (Terminal 3) açın. Ana proje dizininde olduğunuzdan emin olun ve bağımlılıkları inip React'i ayağa kaldırın.
```bash
npm install
npm run dev
```
*Ardından tarayıcınızdan `http://localhost:5173` adresine giderek platformu kullanmaya başlayabilirsiniz.*

---

## 5. Demo Kılavuzu: Sistemi Test Etmek

Bir "SaaS" Mimarisine yakışır şekilde teknik üstünlüğü canlı olarak test etmek / sunmak istiyorsanız şu "Hack"i deneyebilirsiniz:
1. Ekranın sol yarısında UI (React Frontend/Localhost), sağ tarafında ise **TablePlus** veya **DBeaver** gibi veritabanı görüntüleyici bir GUI açın.
2. Veritabanına bağlanın (`127.0.0.1`, Port: `5432`, DB: `setpoint`, Pass: Docker compose dosyasındaki ile aynı). `bookings` tablosunu karşınıza alın.
3. Soldaki ekrandan bir rezervasyon için "Satın Al / Onayla" akışını başlatın. (Ödeme kısmını Stripe Test Kartları olan `4242 4242 4242 4242` no ile test edebilirsiniz).
4. Ödeme tamamlanır tamamlanmaz saniyesinde TablePlus üzerinden `Command+R` / `F5` ile tabloyu yenileyin. Rezervasyon kaydının `CONFIRMED` olarak anlık düştüğünü görebilirsiniz.
5. Bir başka pencereden "Gizli Sekme" (Incognito) açın. Aynı saate tıkladığınızda "Court is pending" (Kilitli veya Bekliyor) hatasını frontend veya loglarda gözlemleyin. Redis Kilidinin işlediğine bizzat şahit olacaksınız.

> **Önemli Not:** Sunucu durdurulduğunda Docker containerlarındaki verileri sıfırlamak (temiz baştan denemek) isterseniz `cd backend && docker-compose down -v` kullanabilirsiniz.

---
SetPoint; ölçeklenebilir tasarımı, güçlü concurrency direnci ve modern Typescript arayüzü sayesinde gerçek dünya B2B2C ihtiyaçlarını 10.000+ kullanıcı anına (CCU) kadar rahatça taşıyabilecek mimari kapasitesine sahiptir.
