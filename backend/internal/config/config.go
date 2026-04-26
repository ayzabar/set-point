package config

import (
	"log"
	"log/slog"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	AppEnv              string
	Port                string
	DatabaseURL         string
	RedisAddr           string
	JWTSecret           string
	CORSAllowedOrigins  []string
	StripeSecretKey     string
	StripeWebhookSecret string
	StripeCurrency      string // ISO 4217 (lowercase) — defaults to "try"
	AWSRegion           string
	AWSAccessKey        string
	AWSSecretKey        string
	AWSS3Bucket         string
	AWSS3Endpoint       string // Optional: for S3-compatible services (R2, MinIO)
}

func (c Config) IsProduction() bool {
	return strings.EqualFold(c.AppEnv, "production") || strings.EqualFold(c.AppEnv, "prod")
}

func Load() Config {
	if err := godotenv.Load(); err != nil {
		slog.Info("no .env file found, reading from environment")
	}

	origins := getEnv("CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000")
	parsed := strings.Split(origins, ",")
	for i := range parsed {
		parsed[i] = strings.TrimSpace(parsed[i])
	}

	appEnv := getEnv("APP_ENV", "development")

	jwtSecret := os.Getenv("JWT_SECRET")
	cfg := Config{
		AppEnv:              appEnv,
		Port:                getEnv("PORT", "8080"),
		DatabaseURL:         getEnv("DATABASE_URL", "postgres://setpoint:setpoint@localhost:5432/setpoint?sslmode=disable"),
		RedisAddr:           getEnv("REDIS_ADDR", "localhost:6379"),
		JWTSecret:           jwtSecret,
		CORSAllowedOrigins:  parsed,
		StripeSecretKey:     getEnv("STRIPE_SECRET_KEY", ""),
		StripeWebhookSecret: getEnv("STRIPE_WEBHOOK_SECRET", ""),
		StripeCurrency:      strings.ToLower(getEnv("STRIPE_CURRENCY", "try")),
		AWSRegion:           getEnv("AWS_REGION", "eu-central-1"),
		AWSAccessKey:        getEnv("AWS_ACCESS_KEY", ""),
		AWSSecretKey:        getEnv("AWS_SECRET_KEY", ""),
		AWSS3Bucket:         getEnv("AWS_S3_BUCKET", ""),
		AWSS3Endpoint:       getEnv("AWS_S3_ENDPOINT", ""),
	}

	if cfg.JWTSecret == "" {
		if cfg.IsProduction() {
			log.Fatal("FATAL: JWT_SECRET is required in production (APP_ENV=production)")
		}
		slog.Warn("JWT_SECRET not set; using insecure development fallback — do NOT run this in production")
		cfg.JWTSecret = "setpoint-dev-secret-change-in-prod"
	}

	return cfg
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
