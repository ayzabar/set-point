# Task 20: Environment & Security Isolation

**Goal:** Secure the application by moving all hardcoded configuration parameters into a robust `.env` pattern, preparing the Docker and Cloud environments.

## Step 1: Backend Dotenv Support
1. In the `backend` folder, install `github.com/joho/godotenv`.
2. Edit `backend/internal/config/config.go` to load from a `.env` file optionally before reading `os.Getenv()`.
3. Extract ALL secrets into the `Config` struct if they aren't there already:
   - `CORS_ALLOWED_ORIGINS` (comma separated string).
   - `JWT_SECRET`
   - `DATABASE_URL`
   - `REDIS_ADDR`
   - `PORT`

## Step 2: Fix Hardcoded Logic
1. Go to `backend/cmd/api/main.go`.
2. Replace `AllowedOrigins: []string{"http://localhost:5173", "http://localhost:3000"}` with a string-split slice parsed from `cfg.CORSAllowedOrigins`.
3. Ensure you remove any remaining plaintext passwords or secrets in Go files, using the `cfg` object instead.

## Step 3: Frontend Environment Variable
1. In the frontend root, create a `.env` file: `VITE_API_URL=http://localhost:8080/api/v1`.
2. In `src/api/client.ts`, replace the hardcoded `baseURL: 'http://localhost:8080/api/v1'` with `import.meta.env.VITE_API_URL`.

## Definition of Done
- Deleting `.env` causes the app to fail to start (proving it relies strictly on env).
- CORS headers are dynamically populated.
- Frontend Axios hits `import.meta.env.VITE_API_URL`.
