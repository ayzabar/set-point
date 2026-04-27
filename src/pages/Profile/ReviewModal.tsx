import { useState } from 'react';
import { useSubmitReview } from '../../api/hooks';
import { Spinner } from '../../components/Spinner';
import type { UserBooking } from '../../types';

interface ReviewModalProps {
  open: boolean;
  booking: UserBooking;
  onClose: () => void;
  onSuccess: () => void;
}

function InteractiveStars({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= (hovered || value);
        return (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setHovered(i)}
            onClick={() => onChange(i)}
            className="transition-transform hover:scale-110"
          >
            <span
              className={`material-symbols-outlined text-3xl ${
                filled ? 'text-tertiary-fixed-dim' : 'text-outline-variant'
              }`}
              style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              star
            </span>
          </button>
        );
      })}
    </div>
  );
}

const ratingLabels: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function ReviewModal({ open, booking, onClose, onSuccess }: ReviewModalProps) {
  const submitReview = useSubmitReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }

    submitReview.mutate(
      { bookingId: booking.id, rating, comment },
      {
        onSuccess: () => {
          onSuccess();
          setRating(0);
          setComment('');
        },
        onError: () => {
          setError('Failed to submit review. Please try again.');
        },
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-on-surface">Leave a Review</h2>
          <button
            onClick={onClose}
            className="text-secondary hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Booking context */}
        <div className="bg-surface-container-low rounded-xl p-4 mb-6">
          <p className="text-sm font-bold text-primary">{booking.tenantName}</p>
          <p className="text-xs text-secondary mt-1">
            {booking.courtName} &middot;{' '}
            {new Date(booking.startTime).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star rating */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-3">
              Your Rating
            </label>
            <div className="flex items-center gap-4">
              <InteractiveStars value={rating} onChange={setRating} />
              {rating > 0 && (
                <span className="text-sm font-bold text-on-surface">
                  {ratingLabels[rating]}
                </span>
              )}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Comment <span className="normal-case font-medium">(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Share your experience..."
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {error && <p className="text-error text-sm font-medium">{error}</p>}

          <button
            type="submit"
            disabled={submitReview.isPending}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {submitReview.isPending && <Spinner />}
            {submitReview.isPending ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
}
