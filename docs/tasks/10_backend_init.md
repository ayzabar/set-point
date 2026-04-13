# Task 10: Backend Initialization & Schema

**Goal:** Initialize the Go backend project, configure tooling (Docker, `sqlc`, `chi`), and apply the first database migration.

## Context
You are starting the Go backend from scratch. The UI mockups are complete. We are now building the real APIs.
- Read `docs/BACKEND_ROADMAP.md` for architecture decisions.
- Read `docs/03_DATABASE_SCHEMA.md` to map TS interfaces to PostgreSQL tables.

## Step 1: Project Setup
1. Inside the root of the project (or create a `backend` folder if you prefer keeping frontend separate, but let's stick to root or your preferred setup. For SetPoint, let's create a `backend` folder under root to keep it clean: `/backend`).
2. Run `go mod init github.com/SetPointSaaS/backend` (or equivalent).
3. Create the standard structure:
   - `cmd/api/`
   - `internal/api/`
   - `internal/config/`

## Step 2: Docker Compose
1. Create `docker-compose.yml` in the `/backend` folder.
2. Add two services:
   - `postgres`: Image `postgres:15-alpine`. Expose `5432`. Set basic env vars (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB=setpoint`).
   - `redis`: Image `redis:7-alpine`. Expose `6379`.

## Step 3: Database Migrations & sqlc
1. Install `golang-migrate` CLI.
2. Create your first migration `001_init_schema.up.sql` in `db/migrations/`.
   - Implement the schema dictated by `docs/03_DATABASE_SCHEMA.md` (Users, Tenants, Courts, Bookings). Use UUIDs for Primary Keys.
3. Configure `sqlc.yaml`.
4. Add a sample query `db/queries/models.sql` (e.g., `SELECT * FROM tenants;`) just to test.
5. Run `sqlc generate`.

## Step 4: The Core Router
1. Install `go-chi/chi` (`go get github.com/go-chi/chi/v5`).
2. In `cmd/api/main.go`, initialize the `chi.Router`.
3. Add a simple GET `/api/v1/health` endpoint yielding `{"status": "ok", "db": "pending"}`.
4. Add a `Makefile` with basic targets: `run`, `postgres`, `migrateup`, `migratedown`, `sqlc`.

## Definition of Done
- `docker-compose up -d` successfully starts Postgres and Redis.
- `make run` starts the API on port `8080`.
- Calling `curl localhost:8080/api/v1/health` returns HTTP 200.
- `sqlc` generates models inside `internal/repository/` based on successful migrations.

When finished, update `docs/MASTER_ROADMAP.md` and task tracking.
