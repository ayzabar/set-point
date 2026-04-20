import type { UserBooking } from '../../types';

interface BookingHistoryCardProps {
  booking: UserBooking;
  onReview: (booking: UserBooking) => void;
}

const statusBadge: Record<UserBooking['status'], { bg: string; text: string; label: string }> = {
  UPCOMING:  { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Upcoming' },
  COMPLETED: { bg: 'bg-surface-container-high', text: 'text-secondary', label: 'Completed' },
  CANCELLED: { bg: 'bg-error-container', text: 'text-on-error-container', label: 'Cancelled' },
};

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return { date, time };
}

export function BookingHistoryCard({ booking, onReview }: BookingHistoryCardProps) {
  const badge = statusBadge[booking.status];
  const start = formatDateTime(booking.startTime);
  const end = formatDateTime(booking.endTime);
  const showReviewBtn = booking.status === 'COMPLETED' && !booking.hasReviewed;

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 sunlight-shadow">
      <div className="flex items-start justify-between gap-4">
        {/* Left: details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-base font-bold text-primary truncate">{booking.tenantName}</h3>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${badge.bg} ${badge.text}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-secondary font-medium mb-3">
            <span className="material-symbols-outlined text-sm">sports_tennis</span>
            <span>{booking.courtName}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-secondary">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">calendar_today</span>
              {start.date}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">schedule</span>
              {start.time} – {end.time}
            </span>
            <span className="font-bold text-on-surface">
              {booking.price} ₺
            </span>
          </div>
        </div>

        {/* Right: review action or reviewed check */}
        <div className="flex-shrink-0 flex flex-col items-end gap-2">
          {showReviewBtn && (
            <button
              onClick={() => onReview(booking)}
              className="bg-tertiary-fixed text-on-tertiary-fixed px-4 py-2 rounded-lg text-xs font-bold tracking-tight hover:opacity-90 transition-all flex items-center gap-1.5"
            >
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
              Değerlendir
            </button>
          )}
          {booking.status === 'COMPLETED' && booking.hasReviewed && (
            <span className="flex items-center gap-1 text-xs font-medium text-primary">
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                check_circle
              </span>
              Reviewed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
