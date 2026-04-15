package config

import (
	"log"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	Port                string
	DatabaseURL         string
	RedisAddr           string
	JWTSecret           string
	CORSAllowedOrigins  []string
	StripeSecretKey     string
	StripeWebhookSecret string
	AWSRegion           string
	AWSAccessKey        string
	AWSSecretKey        string
	AWSS3Bucket         string
	AWSS3Endpoint       string // Optional: for S3-compatible services (R2, MinIO)
}

func Load() Config {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, reading from environment")
	}

	origins := getEnv("CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000")
	parsed := strings.Split(origins, ",")
	for i := range parsed {
		parsed[i] = strings.TrimSpace(parsed[i])
	}

	return Config{
		Port:                getEnv("PORT", "8080"),
		DatabaseURL:         getEnv("DATABASE_URL", "postgres://setpoint:setpoint@localhost:5432/setpoint?sslmode=disable"),
		RedisAddr:           getEnv("REDIS_ADDR", "localhost:6379"),
		JWTSecret:           getEnv("JWT_SECRET", "setpoint-dev-secret-change-in-prod"),
		CORSAllowedOrigins:  parsed,
		StripeSecretKey:     getEnv("STRIPE_SECRET_KEY", ""),
		StripeWebhookSecret: getEnv("STRIPE_WEBHOOK_SECRET", ""),
		AWSRegion:           getEnv("AWS_REGION", "eu-central-1"),
		AWSAccessKey:        getEnv("AWS_ACCESS_KEY", ""),
		AWSSecretKey:        getEnv("AWS_SECRET_KEY", ""),
		AWSS3Bucket:         getEnv("AWS_S3_BUCKET", ""),
		AWSS3Endpoint:       getEnv("AWS_S3_ENDPOINT", ""),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
