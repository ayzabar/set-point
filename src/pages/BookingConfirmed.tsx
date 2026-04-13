import { Footer } from '../components/Footer';
import { SuccessHeader } from './BookingConfirmed/SuccessHeader';
import { QRCodeDisplay } from './BookingConfirmed/QRCodeDisplay';
import { ReservationDetails } from './BookingConfirmed/ReservationDetails';
import { ActionButtons } from './BookingConfirmed/ActionButtons';

export default function BookingConfirmed() {
  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col">
      {/* TopNavBar intentionally suppressed — Transactional Success Screen */}

      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-24">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="md:col-span-5 flex flex-col space-y-6">
            <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0_12px_32px_-4px_rgba(18,28,44,0.08)] flex flex-col items-center text-center">
              <SuccessHeader />
              <QRCodeDisplay />
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-7 space-y-6">
            <ReservationDetails />
            <ActionButtons />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
