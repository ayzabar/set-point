import { useState, useMemo } from 'react';
import { useClubReviews } from '../../api/hooks';
import { ReviewCardSkeleton, Skeleton } from '../../components/Skeleton';
import type { Review } from '../../types';

const INITIAL_VISIBLE = 3;

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`material-symbols-outlined text-sm ${
            i <= rating ? 'text-tertiary-fixed-dim' : 'text-outline-variant'
          }`}
          style={i <= rating ? { fontVariationSettings: "'FILL' 1" } : undefined}
        >
          star
        </span>
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const initials = review.userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 sunlight-shadow">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        {review.userAvatar ? (
          <img
            src={review.userAvatar}
            alt={review.userName}
            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-black text-on-primary">{initials}</span>
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Name + timestamp row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-sm font-bold text-on-surface truncate">{review.userName}</p>
            <span className="text-[10px] text-secondary whitespace-nowrap">
              {timeAgo(review.createdAt)}
            </span>
          </div>

          {/* Stars */}
          <div className="mb-3">
            <StarRow rating={review.rating} />
          </div>

          {/* Comment */}
          <p className="text-sm text-secondary leading-relaxed">{review.comment}</p>
        </div>
      </div>
    </div>
  );
}

interface ClubReviewsProps {
  tenantId: string;
}

export function ClubReviews({ tenantId }: ClubReviewsProps) {
  const { data: reviews, isLoading } = useClubReviews(tenantId);
  const [showAll, setShowAll] = useState(false);

  const avgRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  if (isLoading) {
    return (
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-2">
            <Skeleton variant="text" className="w-24 h-5" />
            <Skeleton variant="text" className="w-40" />
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <ReviewCardSkeleton key={i} />
          ))}
        </div>
      </section>
    );
  }

  if (!reviews || reviews.length === 0) {
    return (
      <section>
        <h2 className="text-xl font-bold text-on-surface mb-4">Reviews</h2>
        <p className="text-sm text-secondary">No reviews yet. Be the first to leave one!</p>
      </section>
    );
  }

  const visibleReviews = showAll ? reviews : reviews.slice(0, INITIAL_VISIBLE);
  const hasMore = reviews.length > INITIAL_VISIBLE;

  return (
    <section>
      {/* Header with aggregate rating */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-on-surface">Reviews</h2>
          <div className="flex items-center gap-2 mt-1">
            <StarRow rating={Math.round(avgRating)} />
            <span className="text-sm font-black text-on-surface">{avgRating.toFixed(1)}</span>
            <span className="text-xs text-secondary">({reviews.length} reviews)</span>
          </div>
        </div>
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {visibleReviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>

      {/* Show more / less */}
      {hasMore && (
        <button
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-6 text-sm font-bold text-primary hover:underline transition-all"
        >
          {showAll ? 'Show Less' : `Show All ${reviews.length} Reviews`}
        </button>
      )}
    </section>
  );
}
