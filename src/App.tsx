import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import SearchResults from './pages/SearchResults';
import ClubDetail from './pages/ClubDetail';
import Checkout from './pages/Checkout';
import BookingConfirmed from './pages/BookingConfirmed';
import ClubOwnerDashboard from './pages/ClubOwnerDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/club/:id" element={<ClubDetail />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/booking-confirmed" element={<BookingConfirmed />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={['TENANT', 'ADMIN']}>
              <ClubOwnerDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
