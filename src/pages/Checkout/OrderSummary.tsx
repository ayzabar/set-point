import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookingStore, type PendingSlot } from '../../store/useBookingStore';
import { useConfirmBooking } from '../../api/hooks';

const SERVICE_FEE = 35;
const VAT_RATE = 0.18;

const fallbackSlot: PendingSlot = {
  clubName: 'Club',
  courtName: 'Court',
  date: '-',
  startTime: '-',
  endTime: '-',
  price: 0,
  courtId: '',
  rawDate: '',
};

function formatPrice(n: number) {
  return `₺${n.toFixed(2)}`;
}

export function OrderSummary() {
  const navigate = useNavigate();
  const pendingSlot = useBookingStore((s) => s.pendingSlot);
  const clearPendingSlot = useBookingStore((s) => s.clearPendingSlot);
  const slot = pendingSlot ?? fallbackSlot;

  const confirmMutation = useConfirmBooking();
  const [error, setError] = useState<string | null>(null);

  const courtRental = slot.price;
  const vat = Math.round(courtRental * VAT_RATE);
  const total = courtRental + SERVICE_FEE + vat;

  const handlePay = () => {
    if (!pendingSlot || !pendingSlot.courtId) return;

    setError(null);

    confirmMutation.mutate(
      {
        court_id: pendingSlot.courtId,
        date: pendingSlot.rawDate,
        start_time: pendingSlot.startTime,
        end_time: pendingSlot.endTime,
        payment_token: 'tok_mock',
      },
      {
        onSuccess: () => {
          clearPendingSlot();
          navigate('/booking-confirmed');
        },
        onError: () => {
          setError('Payment failed. Your lock may have expired. Please try again.');
        },
      },
    );
  };

  return (
    <>
      <div className="bg-primary-container text-white rounded-xl overflow-hidden shadow-2xl relative">
        {/* Dot pattern overlay */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="p-8 relative z-10">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-tertiary-fixed p-2 rounded-lg">
              <span className="material-symbols-outlined text-on-tertiary-fixed">
                sports_tennis
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-widest uppercase text-on-primary-container">
                Booking Summary
              </h3>
              <p className="text-xs text-on-primary-container/80">
                Ref: #SP-88291
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Slot info */}
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xl font-bold tracking-tight">
                  1 Hour at {slot.clubName}
                </p>
                <p className="text-sm text-on-primary-container font-medium mt-1">
                  {slot.date} &bull; {slot.startTime} - {slot.endTime}
                </p>
              </div>
              <span className="text-xl font-black">
                {formatPrice(total)}
              </span>
            </div>

            <div className="h-px bg-white/10" />

            {/* Price breakdown */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm font-medium text-on-primary-container">
                <span>Court Rental</span>
                <span>{formatPrice(courtRental)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-on-primary-container">
                <span>Service Fee</span>
                <span>{formatPrice(SERVICE_FEE)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-on-primary-container">
                <span>VAT (18%)</span>
                <span>{formatPrice(vat)}</span>
              </div>
            </div>

            {/* Promo code */}
            <div className="bg-white/5 p-4 rounded-lg flex items-center gap-3">
              <span className="material-symbols-outlined text-tertiary-fixed">
                confirmation_number
              </span>
              <input
                className="bg-transparent border-0 focus:ring-0 p-0 text-sm placeholder:text-white/40 w-full"
                placeholder="Promo Code"
                type="text"
              />
              <button className="text-xs font-bold uppercase tracking-widest hover:text-tertiary-fixed transition-colors">
                Apply
              </button>
            </div>

            {/* Error */}
            {error && (
              <p className="text-error text-sm font-medium text-center bg-error-container/20 p-3 rounded-lg">
                {error}
              </p>
            )}

            {/* Total & Pay */}
            <div className="pt-4">
              <div className="flex justify-between items-end mb-8">
                <span className="text-xs font-bold uppercase tracking-widest text-on-primary-container">
                  Total Amount
                </span>
                <span className="text-5xl font-black tracking-tighter">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                onClick={handlePay}
                disabled={confirmMutation.isPending}
                className="w-full bg-tertiary-fixed hover:bg-tertiary-fixed-dim text-on-tertiary-fixed font-black text-lg py-5 rounded-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 group disabled:opacity-50"
              >
                <span>{confirmMutation.isPending ? 'Processing...' : 'Pay Now'}</span>
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>

              <p className="text-center text-[10px] uppercase font-bold tracking-[0.2em] text-on-primary-container/60 mt-6 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-xs">
                  verified_user
                </span>
                Instant Confirmation &bull; No Refund Policy
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="mt-8 flex justify-between px-4">
        <div className="flex flex-col items-center gap-2 grayscale opacity-40">
          <span className="material-symbols-outlined text-3xl">
            credit_card
          </span>
          <span className="text-[10px] font-bold uppercase">PCI Compliant</span>
        </div>
        <div className="flex flex-col items-center gap-2 grayscale opacity-40">
          <span className="material-symbols-outlined text-3xl">verified</span>
          <span className="text-[10px] font-bold uppercase">SSL Secured</span>
        </div>
        <div className="flex flex-col items-center gap-2 grayscale opacity-40">
          <span className="material-symbols-outlined text-3xl">
            account_balance
          </span>
          <span className="text-[10px] font-bold uppercase">
            Central Bank Auth
          </span>
        </div>
      </div>
    </>
  );
}
