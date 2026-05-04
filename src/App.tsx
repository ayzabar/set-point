import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';

// Top-level pages — lazy so each route ships its own chunk and the initial
// bundle only contains the router shell + landing dependencies.
const Landing = lazy(() => import('./pages/Landing'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const ClubDetail = lazy(() => import('./pages/ClubDetail'));
const Checkout = lazy(() => import('./pages/Checkout'));
const BookingConfirmed = lazy(() => import('./pages/BookingConfirmed'));
const Profile = lazy(() => import('./pages/Profile'));
const ClubOwnerDashboard = lazy(() => import('./pages/ClubOwnerDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Dashboard child routes — named exports, mapped to a default for React.lazy.
const Overview = lazy(() =>
  import('./pages/Dashboard/Overview').then((m) => ({ default: m.Overview })),
);
const CourtsManagement = lazy(() =>
  import('./pages/Dashboard/CourtsManagement').then((m) => ({ default: m.CourtsManagement })),
);
const Settings = lazy(() =>
  import('./pages/Dashboard/Settings').then((m) => ({ default: m.Settings })),
);

const ALL_ROLES = ['USER', 'TENANT', 'ADMIN'];

/**
 * Page-level fallback rendered while a route chunk is downloading. Sized to
 * the viewport so the layout doesn't collapse to a few-pixel sliver during
 * the network round-trip.
 */
function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen w-full flex items-center justify-center bg-surface"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest text-secondary">
          Loading
        </span>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/club/:id" element={<ClubDetail />} />

            <Route
              path="/checkout"
              element={
                <ProtectedRoute roles={ALL_ROLES}>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/booking-confirmed"
              element={
                <ProtectedRoute roles={ALL_ROLES}>
                  <BookingConfirmed />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute roles={ALL_ROLES}>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Nested admin dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['TENANT', 'ADMIN']}>
                  <ClubOwnerDashboard />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<Overview />} />
              <Route path="courts" element={<CourtsManagement />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Catch-all 404 — must be last */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
