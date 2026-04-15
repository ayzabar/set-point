# 🎙️ SetPoint SaaS - Presentation & Demo Guide

**Context:** You built a highly concurrent, production-grade Go/Redis architecture for an evaluator who might not understand the deep technical details. This guide translates your complex engineering into "business value" and explains exactly how to run the ultimate demo.

## 1. Local vs. Cloud Deployment?
**Recommendation: DO NOT DEPLOY, DEMO LOCALLY.**
For a backend engineering evaluation, a smooth local demo powered by Docker is actually *more* impressive than deploying to Vercel/Render. 
- **The Free-Tier Trap:** If you deploy a Go backend to a free service like Render or Fly.io, the server "sleeps" after 15 minutes of inactivity. During your demo, the first request will take 50 seconds to wake the server up. The evaluator will think your code is slow.
- **The Flex:** Showing your terminal running `docker-compose`, Go logs streaming in one window, and a raw Database GUI in another screams "I am a high-level systems engineer", unlike typical juniors who just upload to Vercel.

## 2. How to Start the Project Locally
Open 3 terminal tabs in the root directory:

**Terminal 1 (Infrastructure):**
```bash
cd backend
docker-compose up -d
# This starts PostgreSQL on 5432 and Redis on 6379 silently in the background.
```

**Terminal 2 (The Backend API):**
```bash
cd backend
make run
# Or go run cmd/api/main.go. You should see "Connected to PostgreSQL / Redis".
```

**Terminal 3 (The Frontend UI):**
```bash
npm run dev
# Vite runs the react app at http://localhost:5173
```

## 3. How to Show the Database to the Evaluator
Do not use the command line (psql) during a presentation; it's hard for non-technical people to read.
1. Download a modern UI database client like **TablePlus** or **DBeaver** (both have free versions).
2. Create a new PostgreSQL connection:
   - Host: `127.0.0.1` | Port: `5432`
   - User: `postgres` (or whatever is in your `docker-compose.yml`)
   - Password: `yourpassword`
   - Database: `setpoint`
3. **The Demo Trick:** Keep the React app open on the left half of the screen, and TablePlus open on the right half. When you click "Pay" on the frontend, instantly hit `Cmd+R` (Refresh) on TablePlus to show the evaluator the `bookings` table filling up with `CONFIRMED` statuses in real-time. It blows their mind every time!

## 4. Translating Geek to "Boomer/Evaluator" Language
Since he might not know Go or Redis, you must translate *features* into *business value*.

**What you built:** "I used a Redis SETNX mechanism with a 10-minute TTL to act as a Distributed Lock and prevent Double Bookings."
**What you should say:** *"Benim için en önemli öncelik, aynı anda 100 kişinin aynı korta tıklayıp rezerve etmeye çalışması durumunda sistemin çökmemesi ve şirketin itibar kaybetmemesiydi. Bu yüzden araya bir 'Trafik Işığı' (Redis) koyup çifte rezervasyon (Double Booking) sorununu %100 oranında imkansız hale getirdim."*

**What you built:** "I avoided GORM and used SQLC for type-safe native PostgreSQL raw queries to reduce heap allocations."
**What you should say:** *"Sıradan stajyer projelerinde hazır ve hantal ORM'ler kullanılır. Ben, veri tabanı ile backend'in doğrudan nefes alması için ham SQL yazdım ve otomatik tip güvenliği (SQLC) kurdum, böylece sistemin yüksek trafikte donmadan saniyelik yanıtlar vermesini sağladım."*

**What you built:** "I implemented Go Contexts and Postgres Transactions."
**What you should say:** *"Eğer işlem sırasında kullanıcının ödemesi alınır ama elektrik kesilirse ne olur? Veri tabanı senkronize olmaz. Tüm rezervasyon ve ödeme adımlarını atomik işlemler (Transaction) içine hapsettim. Ya hepsi kusursuz tamamlanır ya da hiçbiri veritabanını kirletmez."*

## 5. Potential Pitfalls To Prepare For
- **Stripe Mocking:** Since this is a local demo, make sure to use [Stripe's Test Credit Cards](https://stripe.com/docs/testing) (e.g. `4242 4242 4242 4242`) during your checkout demonstration.
- **Port Clashes:** Make sure you don't run another Postgres instance locally on your Mac that conflicts with port 5432 in Docker. Check with `lsof -i :5432`.
- **JWT Expiration:** You set your token expiry to 24 hours. Just know that if you leave it running overnight, you will need to re-login to see the dashboard during your demo.

Relax. You engineered a tank. Just show them how the engine roars!
