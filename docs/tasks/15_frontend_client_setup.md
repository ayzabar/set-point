# Task 15: HTTP Client, React Query & Zustand Setup

**Goal:** Establish the foundation for Phase 6 Frontend Integration. Set up Axios for HTTP requests, equip the app with React Query for state caching, configure Zustand to handle JWTs, and add a simple `LoginModal`.

## Context
Up until now, the React MVP was isolated from the Go backend. We are now wiring them together. All future fetch calls will run through an Axios instance that natively intercepts requests and injects the `Authorization: Bearer <token>` into the header.

## Step 1: Dependencies
Inside your frontend directory (root, since this is a Vite app), install the required packages:
```bash
npm install axios @tanstack/react-query zustand jwt-decode
```

## Step 2: Global Zustand Store (`src/store/index.ts`)
1. Expand the existing Zustand store.
2. Add a `user` object and `token` string to the state.
3. Add a `login(token, user)` method that saves the token to `localStorage` and updates the state.
4. Add a `logout()` method that clears `localStorage` and nullifies the state.

## Step 3: Axios Instance (`src/api/client.ts`)
1. Create a centralized Axios instance.
2. Set the `baseURL` to `http://localhost:8080/api/v1` (the Go backend).
3. Add a request interceptor:
   - Before any request goes out, read `localStorage.getItem('auth-storage')` (or wherever Zustand persists it).
   - If a token exists, add it to the headers: `config.headers.Authorization = "Bearer " + token`.

## Step 4: React Query Provider & Routing
1. In `src/main.tsx`, wrap the entire app with `QueryClientProvider` and `BrowserRouter`.
   - Ensure you instantiate a `new QueryClient()`.
2. Clean up any loose `<a href="#">` tags in the navigation and upgrade them to React Router `<Link to="...">` components so that page transitions won't cause hard reloads.

## Step 5: Login UI
1. We need a way for users to log in to test the Booking and Dashboard flows.
2. Build a simple `src/components/LoginModal.tsx` component (or a dedicated `/login` page).
3. The modal should have an Email & Password input.
4. On submit, trigger a `POST /auth/login` via your Axios client.
5. On success (`200 OK`), take the `token` from the response, decode the payload to find the user `role` and `id`, and call `zustand`'s `login` method.
6. Trigger the Modal from the "Giriş Yap" / "Sign In" button on the Navbar.

## Definition of Done
- `QueryClientProvider` is running.
- Network requests correctly append `Bearer` tokens via Axios.
- Clicking Login successfully hits the Go backend, retrieves the real JWT, and saves it in Zustand/Local Storage.
- `MASTER_ROADMAP.md` is updated.
