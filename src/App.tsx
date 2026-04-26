import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import SearchResults from './pages/SearchResults';
import ClubDetail from './pages/ClubDetail';
import Checkout from './pages/Checkout';
import BookingConfirmed from './pages/BookingConfirmed';
import Profile from './pages/Profile';
import ClubOwnerDashboard from './pages/ClubOwnerDashboard';
import { Overview } from './pages/Dashboard/Overview';
import { CourtsManagement } from './pages/Dashboard/CourtsManagement';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import NotFound from './pages/NotFound';

const ALL_ROLES = ['USER', 'TENANT', 'ADMIN'];

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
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
          </Route>

          {/* Backwards-compat redirect */}
          <Route path="/admin/dashboard" element={<Navigate to="/admin/overview" replace />} />

          {/* Catch-all 404 — must be last */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
