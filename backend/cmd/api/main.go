package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/SetPointSaaS/backend/internal/api"
	"github.com/SetPointSaaS/backend/internal/config"
	appMiddleware "github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

func main() {
	cfg := config.Load()

	// Connect to Postgres
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Printf("WARNING: could not connect to database: %v", err)
		log.Println("Starting server without database connection...")
	} else {
		defer pool.Close()
		log.Println("Connected to PostgreSQL")
	}

	// Connect to Redis
	rdb := redis.NewClient(&redis.Options{
		Addr: cfg.RedisAddr,
	})
	if err := rdb.Ping(ctx).Err(); err != nil {
		log.Printf("WARNING: could not connect to Redis: %v", err)
	} else {
		log.Println("Connected to Redis")
	}
	defer rdb.Close()

	// Build router
	r := chi.NewRouter()
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
		MaxAge:           300,
	}))
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)

	healthHandler := api.NewHealthHandler(pool)

	// Service & handler wiring
	queries := repository.New(pool)
	tenantSvc := service.NewTenantService(queries)
	courtSvc := service.NewCourtService(queries)
	authSvc := service.NewAuthService(queries, cfg.JWTSecret)
	bookingSvc := service.NewBookingService(queries, pool, rdb)
	dashboardSvc := service.NewDashboardService(queries)
	tenantHandler := api.NewTenantHandler(tenantSvc)
	courtHandler := api.NewCourtHandler(courtSvc)
	authHandler := api.NewAuthHandler(authSvc)
	bookingHandler := api.NewBookingHandler(bookingSvc)
	dashboardHandler := api.NewDashboardHandler(dashboardSvc)

	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/health", healthHandler.Check)

		// Public
		r.Get("/tenants", tenantHandler.List)
		r.Get("/tenants/{tenantID}", tenantHandler.GetByID)
		r.Get("/tenants/{tenantID}/courts", courtHandler.ListByTenant)
		r.Get("/courts/{courtID}/availability", bookingHandler.Availability)

		// Auth
		r.Post("/auth/register", authHandler.Register)
		r.Post("/auth/login", authHandler.Login)

		// Protected
		r.Group(func(r chi.Router) {
			r.Use(appMiddleware.AuthMiddleware(authSvc))
			r.Get("/me", authHandler.Me)
			r.Post("/bookings/lock", bookingHandler.Lock)
			r.Post("/bookings/confirm", bookingHandler.Confirm)
		})

		// Tenant Dashboard (TENANT role only)
		r.Group(func(r chi.Router) {
			r.Use(appMiddleware.AuthMiddleware(authSvc))
			r.Use(appMiddleware.RequireRole("TENANT", "ADMIN"))
			r.Get("/tenant/stats", dashboardHandler.Stats)
			r.Get("/tenant/bookings", dashboardHandler.Bookings)
			r.Post("/tenant/courts/{courtID}/block", dashboardHandler.BlockCourt)
		})
	})

	// Graceful shutdown
	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  30 * time.Second,
	}

	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		fmt.Printf("SetPoint API listening on :%s\n", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("Shutting down gracefully...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	srv.Shutdown(shutdownCtx)
}
