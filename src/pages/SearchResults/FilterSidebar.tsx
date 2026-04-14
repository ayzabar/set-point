import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchResultCard } from '../../components/SearchResultCard';
import { useSearchTenants } from '../../api/hooks';

type SurfaceFilter = 'All' | 'Clay' | 'Hard' | 'Grass';

function ratingLabel(rating: number): string {
  if (rating >= 9) return `${rating} Exceptional`;
  if (rating >= 8) return `${rating} Very Good`;
  if (rating >= 7) return `${rating} Good`;
  return `${rating}`;
}

export function FilterSidebar() {
  const [searchParams] = useSearchParams();
  const city = searchParams.get('city') || undefined;

  const { data: tenants, isLoading } = useSearchTenants(city);

  const [searchQuery, setSearchQuery] = useState(city ?? '');
  const [surfaceType, setSurfaceType] = useState<SurfaceFilter>('Clay');
  const [priceRange, setPriceRange] = useState(500);

  const surfaceOptions: SurfaceFilter[] = ['Clay', 'Hard', 'Grass'];

  return (
    <aside className="w-full md:w-[420px] bg-surface-container-low p-6 h-auto md:h-[calc(100vh-80px)] overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-on-surface mb-2">
          Tennis Courts{city ? ` in ${city}` : ''}
        </h1>
        <p className="text-sm text-secondary font-medium uppercase tracking-wider">
          {isLoading
            ? 'Searching...'
            : `${tenants?.length ?? 0} Courts Found`}
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-8">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
          search
        </span>
        <input
          className="w-full bg-surface-container-lowest border-none focus:ring-0 focus:border-b-2 focus:border-tertiary-fixed pl-12 pr-4 py-4 rounded-xl sunlight-shadow text-on-surface font-medium"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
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
                onClick={() => setSurfaceType(surface)}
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
              onChange={(e) => setPriceRange(Number(e.target.value))}
            />
            <div className="flex justify-between mt-2 text-xs font-medium text-secondary">
              <span>100 ₺</span>
              <span>1000 ₺</span>
            </div>
          </div>
        </div>

        {/* Result Cards */}
        <div className="pt-4 space-y-4">
          {isLoading && (
            <p className="text-center text-secondary py-8">Loading...</p>
          )}
          {tenants?.map((t) => (
            <SearchResultCard
              key={t.id}
              tenant={t}
              price={350}
              ratingLabel={ratingLabel(t.rating)}
            />
          ))}
          {!isLoading && tenants?.length === 0 && (
            <p className="text-center text-secondary py-8">
              No courts found{city ? ` in ${city}` : ''}.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
