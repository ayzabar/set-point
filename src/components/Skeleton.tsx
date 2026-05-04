import type { CSSProperties } from 'react';

/**
 * Configurable shimmer skeleton. Uses Tailwind's `animate-pulse` and a
 * neutral muted background so the skeleton blends with the design system
 * without competing for attention.
 *
 * Pass either Tailwind utilities via `className` or fixed dimensions via
 * `style` — whichever fits the call site better.
 */
interface SkeletonProps {
  /** Render variant. `text` is a thin line; `rect` and `circle` size from props. */
  variant?: 'rect' | 'text' | 'circle';
  className?: string;
  style?: CSSProperties;
  /** Width helper for inline use (string passes through to CSS width). */
  width?: number | string;
  /** Height helper for inline use. */
  height?: number | string;
  /** ARIA label for screen readers — optional, defaults to "Loading". */
  label?: string;
}

const baseClasses = 'animate-pulse bg-slate-200/80';

export function Skeleton({
  variant = 'rect',
  className = '',
  style,
  width,
  height,
  label = 'Loading',
}: SkeletonProps) {
  const shape =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'text'
      ? 'rounded-md h-3'
      : 'rounded-lg';

  const inline: CSSProperties = {
    ...(width != null ? { width } : null),
    ...(height != null ? { height } : null),
    ...style,
  };

  return (
    <span
      role="status"
      aria-label={label}
      aria-busy="true"
      className={`block ${baseClasses} ${shape} ${className}`}
      style={inline}
    />
  );
}

/* ── Pre-composed skeletons used across the app ──────────────────── */

/** Mirrors `SearchResultCard` — image left, text block right. */
export function SearchResultCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest p-4 rounded-xl sunlight-shadow">
      <div className="flex gap-4">
        <Skeleton className="w-24 h-24 flex-shrink-0" />
        <div className="flex flex-col justify-between py-1 flex-1 min-w-0">
          <div className="space-y-2">
            <Skeleton variant="text" className="w-2/3 h-4" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
          <div className="flex items-center gap-3 mt-2">
            <Skeleton className="w-16 h-5" />
            <Skeleton className="w-14 h-5" />
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Skeleton className="w-20 h-3" />
      </div>
    </div>
  );
}

/** Mirrors a `Profile/BookingHistoryCard` style review row. */
export function ReviewCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 sunlight-shadow">
      <div className="flex items-start gap-4">
        <Skeleton variant="circle" className="w-10 h-10 flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Skeleton variant="text" className="w-32 h-4" />
            <Skeleton variant="text" className="w-12" />
          </div>
          <Skeleton className="w-24 h-4" />
          <div className="space-y-2">
            <Skeleton variant="text" className="w-full" />
            <Skeleton variant="text" className="w-5/6" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** A 7×3 grid of square slot cells matching `TimeSlotGrid`'s layout. */
export function TimeSlotGridSkeleton({ count = 14 }: { count?: number }) {
  return (
    <div>
      <Skeleton variant="text" className="w-32 h-4 mb-4" />
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}

/** Single court tile mirroring the `CourtsManagement` card. */
export function CourtCardSkeleton() {
  return (
    <div className="bg-surface-container-lowest rounded-2xl shadow-sm p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-4">
          <Skeleton variant="text" className="w-2/3 h-5" />
          <div className="flex gap-1">
            <Skeleton className="w-7 h-7" />
            <Skeleton className="w-7 h-7" />
          </div>
        </div>
        <div className="flex gap-2 mb-6">
          <Skeleton className="w-16 h-5" />
          <Skeleton className="w-20 h-5" />
        </div>
      </div>
      <div className="flex items-end justify-between pt-4 border-t border-surface-container-low">
        <div className="space-y-2">
          <Skeleton variant="text" className="w-20" />
          <Skeleton className="w-24 h-7" />
        </div>
        <Skeleton variant="circle" className="w-10 h-10" />
      </div>
    </div>
  );
}

/** Booking-table row with five cells matching the live table layout. */
export function BookingRowSkeleton() {
  return (
    <tr>
      {Array.from({ length: 5 }).map((_, i) => (
        <td key={i} className="py-3 px-6">
          <Skeleton variant="text" className="w-full" />
        </td>
      ))}
    </tr>
  );
}
