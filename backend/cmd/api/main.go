package main

import (
	"context"
	"log"
	"log/slog"
	"net/http"
	"os"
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
	"github.com/stripe/stripe-go/v76"
)

func main() {
	cfg := config.Load()

	// Structured logging — JSON in prod, text everywhere else.
	var handler slog.Handler
	if cfg.IsProduction() {
		handler = slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo})
	} else {
		handler = slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelDebug})
	}
	logger := slog.New(handler).With("app", "setpoint-api", "env", cfg.AppEnv)
	slog.SetDefault(logger)

	// Set Stripe API key
	if cfg.StripeSecretKey != "" {
		stripe.Key = cfg.StripeSecretKey
		slog.Info("stripe API key configured")
	} else {
		slog.Warn("STRIPE_SECRET_KEY not set; payment flows will be skipped")
	}

	// Connect to Postgres
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		slog.Warn("could not connect to database; starting in degraded mode", "error", err)
	} else {
		defer pool.Close()
		slog.Info("connected to PostgreSQL")
	}

	// Connect to Redis
	rdb := redis.NewClient(&redis.Options{
		Addr: cfg.RedisAddr,
	})
	if err := rdb.Ping(ctx).Err(); err != nil {
		slog.Warn("could not connect to Redis", "error", err)
	} else {
		slog.Info("connected to Redis")
	}
	defer rdb.Close()

	// Build router
	r := chi.NewRouter()
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   cfg.CORSAllowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
		MaxAge:           300,
	}))
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)

	healthHandler := api.NewHealthHandler(pool, rdb)

	// Service & handler wiring
	queries := repository.New(pool)
	tenantSvc := service.NewTenantService(queries)
	courtSvc := service.NewCourtService(queries)
	authSvc := service.NewAuthService(queries, cfg.JWTSecret)
	bookingSvc := service.NewBookingService(queries, pool, rdb, cfg.StripeCurrency)
	dashboardSvc := service.NewDashboardService(queries)
	uploadSvc := service.NewUploadService(cfg.AWSRegion, cfg.AWSAccessKey, cfg.AWSSecretKey, cfg.AWSS3Bucket, cfg.AWSS3Endpoint)
	reviewSvc := service.NewReviewService(queries)
	tenantHandler := api.NewTenantHandler(tenantSvc)
	courtHandler := api.NewCourtHandler(courtSvc)
	authHandler := api.NewAuthHandler(authSvc)
	authHandler.SetUploadService(uploadSvc)
	bookingHandler := api.NewBookingHandler(bookingSvc)
	webhookHandler := api.NewWebhookHandler(bookingSvc, cfg.StripeWebhookSecret)
	uploadHandler := api.NewUploadHandler(uploadSvc, tenantSvc)
	dashboardHandler := api.NewDashboardHandler(dashboardSvc)
	reviewHandler := api.NewReviewHandler(reviewSvc)

	// Per-IP rate limiter for auth endpoints. 0.2 tokens/sec = 12/min sustained,
	// burst 5 — enough for legitimate retries, hostile to brute-force.
	authLimiter := appMiddleware.NewIPRateLimiter(0.2, 5)

	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/health", healthHandler.Check)

		// Public
		r.Get("/platform/stats", tenantHandler.PlatformStats)
		r.Get("/tenants", tenantHandler.List)
		r.Get("/tenants/{tenantID}", tenantHandler.GetByID)
		r.Get("/tenants/{tenantID}/courts", courtHandler.ListByTenant)
		r.Get("/tenants/{tenantID}/reviews", reviewHandler.ListByTenant)
		r.Get("/courts/{courtID}/availability", bookingHandler.Availability)

		// Auth (rate-limited)
		r.Group(func(r chi.Router) {
			r.Use(authLimiter.Middleware)
			r.Post("/auth/register", authHandler.Register)
			r.Post("/auth/login", authHandler.Login)
		})

		// Protected
		r.Group(func(r chi.Router) {
			r.Use(appMiddleware.AuthMiddleware(authSvc))
			r.Get("/me", authHandler.Me)
			r.Put("/me", authHandler.UpdateMe)
			r.Post("/me/avatar", authHandler.UploadAvatar)
			r.Post("/bookings/lock", bookingHandler.Lock)
			r.Post("/bookings/{bookingID}/cancel", bookingHandler.Cancel)
			r.Get("/bookings/me", reviewHandler.UserBookings)
			r.Post("/bookings/{bookingID}/reviews", reviewHandler.Create)
		})

		// Stripe Webhook (public, no auth — verified by Stripe signature)
		r.Post("/webhooks/stripe", webhookHandler.HandleStripe)

		// Tenant Dashboard (TENANT role only)
		r.Group(func(r chi.Router) {
			r.Use(appMiddleware.AuthMiddleware(authSvc))
			r.Use(appMiddleware.RequireRole("TENANT", "ADMIN"))
			r.Get("/tenant/stats", dashboardHandler.Stats)
			r.Get("/tenant/bookings", dashboardHandler.Bookings)
			r.Get("/tenant/courts", courtHandler.ListOwn)
			r.Post("/tenant/courts", courtHandler.Create)
			r.Put("/tenant/courts/{courtID}", courtHandler.Update)
			r.Delete("/tenant/courts/{courtID}", courtHandler.Delete)
			r.Post("/tenant/courts/{courtID}/block", dashboardHandler.BlockCourt)
			r.Post("/tenant/upload", uploadHandler.UploadImage)
			r.Put("/tenant/profile", tenantHandler.UpdateProfile)
		})
	})

	// Per-request timeout. Wraps the whole router so any handler that hangs
	// past requestTimeout is cut off with a 503 — protects the server from
	// runaway DB or Redis calls.
	const requestTimeout = 30 * time.Second
	timedHandler := http.TimeoutHandler(r, requestTimeout, `{"error":"request timeout"}`)

	// Graceful shutdown
	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      timedHandler,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: requestTimeout + 5*time.Second, // must exceed TimeoutHandler
		IdleTimeout:  30 * time.Second,
	}

	ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		slog.Info("server listening", "addr", srv.Addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	slog.Info("shutting down gracefully")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	srv.Shutdown(shutdownCtx)
}
