import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { FilterSidebar } from './SearchResults/FilterSidebar';
import { ResultMap } from './SearchResults/ResultMap';
import { useSearchTenants } from '../api/hooks';
import { useGeolocation, haversineDistance } from '../hooks/useGeolocation';
import { getTenantCoords } from './SearchResults/ResultMap';
import type { Tenant } from '../types';

export type SurfaceFilter = 'All' | 'Clay' | 'Hard' | 'Grass';
export type SortOption = 'default' | 'closest' | 'rating';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const city = searchParams.get('city') || undefined;

  const [page, setPage] = useState(1);
  const [accumulated, setAccumulated] = useState<Tenant[]>([]);

  const { data: pageData, isLoading, isFetching } = useSearchTenants(city, page);
  const { position, loading: geoLoading, error: geoError } = useGeolocation();

  const [surfaceType, setSurfaceType] = useState<SurfaceFilter>('All');
  const [priceRange, setPriceRange] = useState(1000);
  const [sortBy, setSortBy] = useState<SortOption>('default');

  // Reset accumulator when the city filter changes — fresh search, page 1.
  useEffect(() => {
    setPage(1);
    setAccumulated([]);
  }, [city]);

  // Merge each new page into the accumulator. Dedupe by id in case the
  // server happens to return overlapping rows on a re-fetch.
  useEffect(() => {
    if (!pageData?.items) return;
    setAccumulated((prev) => {
      // Page 1 is treated as a reset (covers refetches/staleness).
      const base = pageData.meta.page === 1 ? [] : prev;
      const seen = new Set(base.map((t) => t.id));
      const next = [...base];
      for (const t of pageData.items) {
        if (!seen.has(t.id)) {
          seen.add(t.id);
          next.push(t);
        }
      }
      return next;
    });
  }, [pageData]);

  const tenants = accumulated;
  const totalCount = pageData?.meta.total ?? tenants.length;
  const hasNext = pageData?.meta.hasNext ?? false;
  const isLoadingMore = isFetching && page > 1;

  const handleLoadMore = useCallback(() => {
    if (!hasNext || isFetching) return;
    setPage((p) => p + 1);
  }, [hasNext, isFetching]);

  /** Stable distance calculator. Falls back to deterministic mock coords for
   *  legacy rows without lat/lng (handled by getTenantCoords). */
  const getDistance = useCallback(
    (tenant: Tenant, index: number): number | null => {
      if (!position) return null;
      const coords = getTenantCoords(tenant, index);
      return haversineDistance(position, { latitude: coords[0], longitude: coords[1] });
    },
    [position],
  );

  const distanceMap = useMemo(() => {
    const m = new Map<string, number>();
    if (!position) return m;
    tenants.forEach((t, i) => {
      const d = getDistance(t, i);
      if (d != null) m.set(t.id, d);
    });
    return m;
  }, [tenants, position, getDistance]);

  /** Auto-promote the 'closest' sort when geolocation lands and the user
   *  hasn't picked anything else — keeps the UX silently helpful when
   *  permission is granted, and a no-op when it's denied (geoError set). */
  const effectiveSort: SortOption = useMemo(() => {
    if (sortBy === 'default' && position) return 'closest';
    return sortBy;
  }, [sortBy, position]);

  const filteredTenants = useMemo(() => {
    const filterKey = surfaceType.toUpperCase();

    let result = tenants.filter((t) => {
      if (filterKey !== 'ALL' && t.surfaceType !== filterKey) return false;
      if (t.minHourlyPrice != null && t.minHourlyPrice > priceRange) return false;
      return true;
    });

    if (effectiveSort === 'closest') {
      result = [...result].sort((a, b) => {
        const dA = distanceMap.get(a.id) ?? Infinity;
        const dB = distanceMap.get(b.id) ?? Infinity;
        return dA - dB;
      });
    } else if (effectiveSort === 'rating') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [tenants, surfaceType, priceRange, effectiveSort, distanceMap]);

  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      <TopNavBar />
      <main className="pt-20 min-h-screen flex flex-col md:flex-row">
        <FilterSidebar
          city={city}
          tenants={filteredTenants}
          isLoading={isLoading && tenants.length === 0}
          surfaceType={surfaceType}
          onSurfaceTypeChange={setSurfaceType}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          geoLoading={geoLoading}
          geoError={geoError}
          hasPosition={!!position}
          distanceMap={distanceMap}
          totalCount={totalCount}
          hasNext={hasNext}
          isLoadingMore={isLoadingMore}
          onLoadMore={handleLoadMore}
        />
        <ResultMap tenants={filteredTenants} />
      </main>
      <Footer />
    </div>
  );
}
