# Task 23: S3 Image Uploads

**Goal:** Enable tenants to upload real photos of their courts via `multipart/form-data` uploads to an S3-compatible backend (AWS, Cloudflare R2, MinIO).

## Step 1: Backend SDK
1. Run `go get github.com/aws/aws-sdk-go-v2/config github.com/aws/aws-sdk-go-v2/service/s3`.
2. Add `AWS_REGION`, `AWS_ACCESS_KEY`, `AWS_SECRET_KEY`, and `AWS_S3_BUCKET` to your `.env` configuration.

## Step 2: The Upload Endpoint
1. Create a protected endpoint: `POST /api/v1/tenant/upload` (Requires `TENANT` role).
2. It should accept `multipart/form-data` with a key `image`.
3. Parse the file via `r.ParseMultipartForm(10 << 20)` (max 10MB).
4. Run validation (only allow `.png`, `.jpg`, `.jpeg`, `.webp`).
5. Upload the file to S3. Return the public CDN URL: `{"url": "https://cdn.setpoint.app/image_hash.jpg"}`.

## Step 3: Frontend Uploader
1. Inside the Tenant Dashboard (`/dashboard` or similar club profile screen), add a React `FileInput` button "Upload Club Photo".
2. Create an Axios mutation sending `FormData` to `/api/v1/tenant/upload`.
3. On success, use `POST /api/v1/tenant/profile` (or an equivalent update endpoint) to persist the new `url` back over `image_url` on the Tenant DB model.

## Definition of Done
- A Tenant can select an image from their OS and it appears instantly on the S3 bucket.
- The DB updates and the public `LandingPage` and `ClubDetail` page show the real image instead of a grey placeholder.
