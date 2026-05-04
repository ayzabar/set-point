import { SearchResultCard } from '../../components/SearchResultCard';
import { SearchResultCardSkeleton, Skeleton } from '../../components/Skeleton';
import { Spinner } from '../../components/Spinner';
import type { Tenant } from '../../types';
import type { SurfaceFilter, SortOption } from '../SearchResults';

function ratingLabel(rating: number): string {
  if (rating >= 9) return `${rating} Exceptional`;
  if (rating >= 8) return `${rating} Very Good`;
  if (rating >= 7) return `${rating} Good`;
  return `${rating}`;
}

interface FilterSidebarProps {
  city?: string;
  tenants: Tenant[];
  isLoading: boolean;
  surfaceType: SurfaceFilter;
  onSurfaceTypeChange: (v: SurfaceFilter) => void;
  priceRange: number;
  onPriceRangeChange: (v: number) => void;
  sortBy: SortOption;
  onSortByChange: (v: SortOption) => void;
  geoLoading: boolean;
  geoError: string | null;
  hasPosition: boolean;
  distanceMap: Map<string, number>;
  /** Total tenants across all pages — drives the "X of Y shown" copy. */
  totalCount: number;
  /** Whether the server has more pages after the currently-loaded set. */
  hasNext: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

const surfaceOptions: SurfaceFilter[] = ['All', 'Clay', 'Hard', 'Grass'];

export function FilterSidebar({
  city,
  tenants,
  isLoading,
  surfaceType,
  onSurfaceTypeChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortByChange,
  geoLoading,
  geoError,
  hasPosition,
  distanceMap,
  totalCount,
  hasNext,
  isLoadingMore,
  onLoadMore,
}: FilterSidebarProps) {
  return (
    <aside className="w-full md:w-[420px] bg-surface-container-low p-6 h-auto md:h-[calc(100vh-80px)] overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-on-surface mb-2">
          Tennis Courts{city ? ` in ${city}` : ''}
        </h1>
        {isLoading ? (
          <Skeleton variant="text" className="w-40 h-3" />
        ) : (
          <p className="text-sm text-secondary font-medium uppercase tracking-wider">
            {totalCount > tenants.length
              ? `Showing ${tenants.length} of ${totalCount} Courts`
              : `${tenants.length} Courts Found`}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-8">
        {/* Surface Type */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-4">
            Surface Type
          </label>
          <div className="flex flex-wrap gap-2">
            {surfaceOptions.map((surface) => (
              <button
                key={surface}
                onClick={() => onSurfaceTypeChange(surface)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                  surfaceType === surface
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed border-transparent'
                    : 'bg-surface-container-lowest text-secondary hover:bg-surface-bright border-outline-variant/15'
                }`}
              >
                {surface}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-4">
            Price Range (per hour)
          </label>
          <div className="px-2">
            <input
              className="w-full h-1 bg-surface-dim rounded-lg appearance-none cursor-pointer accent-primary"
              max={1000}
              min={100}
              type="range"
              value={priceRange}
              onChange={(e) => onPriceRangeChange(Number(e.target.value))}
            />
            <div className="flex justify-between mt-2 text-xs font-medium text-secondary">
              <span>100 ₺</span>
              <span>{priceRange} ₺</span>
            </div>
          </div>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-4">
            Sort By
          </label>
          <div className="flex flex-wrap gap-2">
            {/* Default */}
            <SortButton
              active={sortBy === 'default'}
              onClick={() => onSortByChange('default')}
            >
              Default
            </SortButton>

            {/* Closest — always visible, disabled when geo is unavailable */}
            <SortButton
              active={sortBy === 'closest'}
              disabled={!hasPosition && !geoLoading}
              onClick={() => {
                if (hasPosition) onSortByChange('closest');
              }}
            >
              {geoLoading ? 'Locating…' : 'Closest'}
            </SortButton>

            {/* Top Rated */}
            <SortButton
              active={sortBy === 'rating'}
              onClick={() => onSortByChange('rating')}
            >
              Top Rated
            </SortButton>
          </div>

          {/* Geo status hint */}
          {geoError && (
            <p className="mt-2 text-[11px] text-secondary">
              {geoError} Sorting by distance is unavailable.
            </p>
          )}
        </div>

        {/* Result Cards */}
        <div className="pt-4 space-y-4">
          {isLoading &&
            Array.from({ length: 4 }).map((_, i) => (
              <SearchResultCardSkeleton key={`skeleton-${i}`} />
            ))}
          {tenants.map((t) => (
            <SearchResultCard
              key={t.id}
              tenant={t}
              price={t.minHourlyPrice ?? 350}
              ratingLabel={ratingLabel(t.rating)}
              distanceKm={distanceMap.get(t.id) ?? null}
            />
          ))}
          {!isLoading && tenants.length === 0 && (
            <p className="text-center text-secondary py-8">
              No courts found{city ? ` in ${city}` : ''}.
            </p>
          )}

          {/* Load More — only shown when more pages are available. */}
          {hasNext && tenants.length > 0 && (
            <div className="pt-4">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="w-full bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-bold text-sm py-3 rounded-xl hover:bg-surface-bright transition-all disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {isLoadingMore && <Spinner />}
                {isLoadingMore ? 'Loading more…' : 'Load More'}
              </button>
            </div>
          )}

          {!hasNext && tenants.length > 0 && totalCount > 0 && (
            <p className="pt-4 text-center text-[11px] uppercase tracking-widest text-secondary">
              End of results
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ── Sort toggle button ───────────────────────────────────── */

function SortButton({
  active,
  disabled = false,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const base = 'px-4 py-2 rounded-full text-xs font-bold transition-all border';

  if (disabled) {
    return (
      <button
        disabled
        className={`${base} bg-surface-container-lowest text-secondary/40 border-outline-variant/10 cursor-not-allowed`}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`${base} ${
        active
          ? 'bg-tertiary-fixed text-on-tertiary-fixed border-transparent'
          : 'bg-surface-container-lowest text-secondary hover:bg-surface-bright border-outline-variant/15'
      }`}
    >
      {children}
    </button>
  );
}
