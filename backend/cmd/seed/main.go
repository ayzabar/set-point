// SetPoint Database Seeder
//
// Populates the PostgreSQL database with realistic Turkish tennis club data,
// courts, and a demo user so the frontend has data to render.
//
// Usage:
//   cd backend && go run ./cmd/seed/
//
// Prerequisites:
//   - PostgreSQL running (docker compose up -d)
//   - Migrations applied (make migrateup)
package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env from the backend directory
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using env vars")
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://setpoint:setpoint@localhost:5432/setpoint?sslmode=disable"
	}

	ctx := context.Background()
	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		log.Fatalf("❌ Failed to connect to PostgreSQL: %v", err)
	}
	defer pool.Close()
	log.Println("✅ Connected to PostgreSQL")

	// ── 1. Seed Tenants (Clubs) ──────────────────────────────────
	tenants := []struct {
		Name     string
		Address  string
		City     string
		Rating   float64
		ImageURL string
		Lat      float64
		Lng      float64
	}{
		{
			Name:     "Bilkent Sports Intl.",
			Address:  "Bilkent Üniversitesi, Çankaya",
			City:     "Ankara",
			Rating:   9.4,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuCECtUWPmcUeHaL7vq4jW97N3Sl_XMBIUZqEX_oNr9Am7aazsD1oyDBkTEzaxLwz2UFBtl8IMccTr-pCwmFvEUEABWXSSKbK5zmz0X5oQMF_NKCOCBCUookbt2OndWRbP0ofw0O-MVM24ja0lKf-JDMLmeKsnHYl0G2DcuMmGTYVgWOmLJW2Dq2Hq0ebXiUyitgz7htUkyOB7ljP-AuiKw2QSoPMqyRYFAQC0Ywub1GMV80YHjOroJ6zOWbrx_l9gg552eycGX7c2Zi",
			Lat:      39.8673, Lng: 32.7495,
		},
		{
			Name:     "Koza Tennis Academy",
			Address:  "Oran Mahallesi, Çankaya",
			City:     "Ankara",
			Rating:   8.9,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuATOF7Pg9THb13v3omJ-f71McoXDouHRWlO3TYCrDdHZH2TI4NFkkWP0j9fWMb_fv1CVOGJB_NSCCMDjFRxRYHZUGaT4Ga5-SB9beMnmuAotTql9XIwFbxdPaPk02LL9vLyuRcGcA8JnZGppTwXN1I4OcFoPIK9liKQ1UWnKMP1JzQAmhU8XJzHKiDbnIZiKCXvR6I0eV6WVWzCxMu3JTE-Iibr12-uZTztbpKIV4lZ1totOjJnu9JXkQ-JrsARCVc_Nq_3qIxamt99",
			Lat:      39.8845, Lng: 32.8519,
		},
		{
			Name:     "Levent Tenis Kulübü",
			Address:  "Levent, Beşiktaş",
			City:     "İstanbul",
			Rating:   9.1,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuDtk6BPUQ2fbaAeGnZSVEZ6YI_0l-zGR0I0yGLjgLfo6L3Gh5DbX3jSOncovj9yVk_pRTl1BIoJLY6iJCTlyQxPPxEozxlWPFe8eNhVlvlaAS-69EmLoJEwfz5YRy4V4rUA_byl8DKLAyNU5Cxj7QVaVacVq2tSXBiK4c7DTZbtDoCNgYCdQR6NzaAHtY9lFgaelxX63JMp0TCVVx8xwf1VCYxVSaB0u-I8RdHxWyinKmIx5DhPA70NFvGXfwk1Sd5M0y2TpNqDk_Ef",
			Lat:      41.0814, Lng: 29.0094,
		},
		{
			Name:     "Fenerbahçe Spor Kulübü Tenis",
			Address:  "Kadıköy Sahil",
			City:     "İstanbul",
			Rating:   9.6,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuBhU4RhWVIbWOsw-Y16HQ7cDXNdG-uiJmVNzBlqJj6NPY1n61J6OLMiuVcCRtY1AJY2Mxmr5mYc-n2GRB-PMQIEUzOjJXL1RFhCt4JBSkCF_GYCLhmezkJISOB-tS2P9tCaGy8FTZ-fNu85JU68EeEFYl8E41TXj6ZGypOvzfrNsEPiA-VnyOnrS-It29agNG4taZA90IJQHTYlyz3XkIHp1JbS5MVJ--9q2H-YHZPcacvJaKRUhwM07cJn7lF9dog8Q2qbsiIkVG4i",
			Lat:      40.9886, Lng: 29.0376,
		},
		{
			Name:     "Karşıyaka Tenis & Yaşam",
			Address:  "Karşıyaka Sahil Yolu",
			City:     "İzmir",
			Rating:   8.7,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuCECtUWPmcUeHaL7vq4jW97N3Sl_XMBIUZqEX_oNr9Am7aazsD1oyDBkTEzaxLwz2UFBtl8IMccTr-pCwmFvEUEABWXSSKbK5zmz0X5oQMF_NKCOCBCUookbt2OndWRbP0ofw0O-MVM24ja0lKf-JDMLmeKsnHYl0G2DcuMmGTYVgWOmLJW2Dq2Hq0ebXiUyitgz7htUkyOB7ljP-AuiKw2QSoPMqyRYFAQC0Ywub1GMV80YHjOroJ6zOWbrx_l9gg552eycGX7c2Zi",
			Lat:      38.4593, Lng: 27.1139,
		},
		{
			Name:     "Bornova Sports Park",
			Address:  "Bornova Merkez",
			City:     "İzmir",
			Rating:   8.4,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuATOF7Pg9THb13v3omJ-f71McoXDouHRWlO3TYCrDdHZH2TI4NFkkWP0j9fWMb_fv1CVOGJB_NSCCMDjFRxRYHZUGaT4Ga5-SB9beMnmuAotTql9XIwFbxdPaPk02LL9vLyuRcGcA8JnZGppTwXN1I4OcFoPIK9liKQ1UWnKMP1JzQAmhU8XJzHKiDbnIZiKCXvR6I0eV6WVWzCxMu3JTE-Iibr12-uZTztbpKIV4lZ1totOjJnu9JXkQ-JrsARCVc_Nq_3qIxamt99",
			Lat:      38.4617, Lng: 27.2189,
		},
		{
			Name:     "Lara Beach Tennis Club",
			Address:  "Lara, Muratpaşa",
			City:     "Antalya",
			Rating:   9.2,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuDtk6BPUQ2fbaAeGnZSVEZ6YI_0l-zGR0I0yGLjgLfo6L3Gh5DbX3jSOncovj9yVk_pRTl1BIoJLY6iJCTlyQxPPxEozxlWPFe8eNhVlvlaAS-69EmLoJEwfz5YRy4V4rUA_byl8DKLAyNU5Cxj7QVaVacVq2tSXBiK4c7DTZbtDoCNgYCdQR6NzaAHtY9lFgaelxX63JMp0TCVVx8xwf1VCYxVSaB0u-I8RdHxWyinKmIx5DhPA70NFvGXfwk1Sd5M0y2TpNqDk_Ef",
			Lat:      36.8506, Lng: 30.8077,
		},
		{
			Name:     "Nilüfer Özel Spor Tesisleri",
			Address:  "Nilüfer Merkez",
			City:     "Bursa",
			Rating:   8.5,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuBhU4RhWVIbWOsw-Y16HQ7cDXNdG-uiJmVNzBlqJj6NPY1n61J6OLMiuVcCRtY1AJY2Mxmr5mYc-n2GRB-PMQIEUzOjJXL1RFhCt4JBSkCF_GYCLhmezkJISOB-tS2P9tCaGy8FTZ-fNu85JU68EeEFYl8E41TXj6ZGypOvzfrNsEPiA-VnyOnrS-It29agNG4taZA90IJQHTYlyz3XkIHp1JbS5MVJ--9q2H-YHZPcacvJaKRUhwM07cJn7lF9dog8Q2qbsiIkVG4i",
			Lat:      40.2189, Lng: 28.9744,
		},
		{
			Name:     "Mersin Marina Tennis",
			Address:  "Yenişehir, Sahil Şeridi",
			City:     "Mersin",
			Rating:   8.8,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuCECtUWPmcUeHaL7vq4jW97N3Sl_XMBIUZqEX_oNr9Am7aazsD1oyDBkTEzaxLwz2UFBtl8IMccTr-pCwmFvEUEABWXSSKbK5zmz0X5oQMF_NKCOCBCUookbt2OndWRbP0ofw0O-MVM24ja0lKf-JDMLmeKsnHYl0G2DcuMmGTYVgWOmLJW2Dq2Hq0ebXiUyitgz7htUkyOB7ljP-AuiKw2QSoPMqyRYFAQC0Ywub1GMV80YHjOroJ6zOWbrx_l9gg552eycGX7c2Zi",
			Lat:      36.7926, Lng: 34.6254,
		},
		{
			Name:     "Gaziantep Allstar Courts",
			Address:  "Şehitkamil Merkez",
			City:     "Gaziantep",
			Rating:   8.3,
			ImageURL: "https://lh3.googleusercontent.com/aida-public/AB6AXuDtk6BPUQ2fbaAeGnZSVEZ6YI_0l-zGR0I0yGLjgLfo6L3Gh5DbX3jSOncovj9yVk_pRTl1BIoJLY6iJCTlyQxPPxEozxlWPFe8eNhVlvlaAS-69EmLoJEwfz5YRy4V4rUA_byl8DKLAyNU5Cxj7QVaVacVq2tSXBiK4c7DTZbtDoCNgYCdQR6NzaAHtY9lFgaelxX63JMp0TCVVx8xwf1VCYxVSaB0u-I8RdHxWyinKmIx5DhPA70NFvGXfwk1Sd5M0y2TpNqDk_Ef",
			Lat:      37.0662, Lng: 37.3833,
		},
	}

	// Court templates per tenant
	courtSets := [][]struct {
		Name    string
		Surface string
		Indoor  bool
		Price   float64
	}{
		// Set A
		{
			{"Center Court", "HARD", false, 250},
			{"Court 2 - Clay", "CLAY", false, 200},
			{"Indoor Arena", "HARD", true, 350},
		},
		// Set B
		{
			{"Main Court", "CLAY", false, 180},
			{"Practice Court 1", "HARD", false, 150},
		},
		// Set C
		{
			{"Grand Court", "GRASS", false, 400},
			{"Court B - Hard", "HARD", false, 220},
			{"Training Hall", "SYNTHETIC", true, 300},
		},
	}

	log.Println("🌱 Seeding tenants and courts...")

	for i, t := range tenants {
		var tenantID string
		err := pool.QueryRow(ctx, `
			INSERT INTO tenants (name, address, city, rating, image_url, latitude, longitude)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			ON CONFLICT DO NOTHING
			RETURNING id
		`, t.Name, t.Address, t.City, t.Rating, t.ImageURL, t.Lat, t.Lng).Scan(&tenantID)

		if err != nil {
			log.Printf("  ⏭️  Tenant '%s' already exists or error: %v", t.Name, err)
			continue
		}

		log.Printf("  ✅ Tenant: %s (ID: %s)", t.Name, tenantID)

		// Pick a court set (round-robin)
		courts := courtSets[i%len(courtSets)]
		for _, c := range courts {
			_, err := pool.Exec(ctx, `
				INSERT INTO courts (tenant_id, name, surface_type, is_indoor, base_hourly_price)
				VALUES ($1, $2, $3::surface_type, $4, $5)
			`, tenantID, c.Name, c.Surface, c.Indoor, c.Price)
			if err != nil {
				log.Printf("    ❌ Court '%s': %v", c.Name, err)
			} else {
				log.Printf("    🎾 Court: %s (%s, %.0f₺/h)", c.Name, c.Surface, c.Price)
			}
		}
	}

	// ── 2. Seed Demo Users ───────────────────────────────────────
	// Password: "password123" hashed with bcrypt
	// Pre-computed so we don't need to import golang.org/x/crypto here.
	bcryptHash := "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"

	demoUsers := []struct {
		Name  string
		Email string
		Phone string
		Role  string
	}{
		{"Demo Player", "player@setpoint.dev", "+905551112233", "USER"},
		{"Demo Club Owner", "owner@setpoint.dev", "+905554445566", "TENANT"},
	}

	log.Println("🌱 Seeding demo users...")
	for _, u := range demoUsers {
		_, err := pool.Exec(ctx, `
			INSERT INTO users (name, email, password_hash, role, phone)
			VALUES ($1, $2, $3, $4::user_role, $5)
			ON CONFLICT (email) DO NOTHING
		`, u.Name, u.Email, bcryptHash, u.Role, u.Phone)
		if err != nil {
			log.Printf("  ❌ User '%s': %v", u.Email, err)
		} else {
			log.Printf("  ✅ User: %s (%s)", u.Email, u.Role)
		}
	}

	fmt.Println()
	log.Println("🎉 Seeding complete!")
	log.Println("   Demo login: player@setpoint.dev / password123")
	log.Println("   Tenant login: owner@setpoint.dev / password123")
}
