import { useState, useMemo, useCallback } from 'react';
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

/**
 * Deterministic mock enrichment for tenants that don't yet carry
 * surfaceType / minHourlyPrice from the backend.
 * Uses a simple hash of the tenant id to assign values so results
 * are stable across re-renders.
 */
const SURFACE_OPTIONS: Tenant['surfaceType'][] = ['CLAY', 'HARD', 'GRASS', 'SYNTHETIC'];

function simpleHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function enrichTenant(t: Tenant): Tenant {
  const hash = simpleHash(t.id);
  return {
    ...t,
    surfaceType: t.surfaceType ?? SURFACE_OPTIONS[hash % SURFACE_OPTIONS.length],
    minHourlyPrice: t.minHourlyPrice ?? 150 + (hash % 17) * 50, // 150–950 range
  };
}

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const city = searchParams.get('city') || undefined;

  const { data: rawTenants, isLoading } = useSearchTenants(city);
  const { position, loading: geoLoading, error: geoError } = useGeolocation();

  const [surfaceType, setSurfaceType] = useState<SurfaceFilter>('All');
  const [priceRange, setPriceRange] = useState(1000);
  const [sortBy, setSortBy] = useState<SortOption>('default');

  /** Enrich tenants once so mock values are stable. */
  const tenants = useMemo(
    () => (rawTenants ?? []).map(enrichTenant),
    [rawTenants],
  );

  /** Stable distance calculator — uses the tenant's index in the *enriched* array for jitter. */
  const getDistance = useCallback(
    (tenant: Tenant, index: number): number | null => {
      if (!position) return null;
      const coords = getTenantCoords(tenant, index);
      return haversineDistance(position, { latitude: coords[0], longitude: coords[1] });
    },
    [position],
  );

  /** Pre-compute distances for every enriched tenant. */
  const distanceMap = useMemo(() => {
    const m = new Map<string, number>();
    if (!position) return m;
    tenants.forEach((t, i) => {
      const d = getDistance(t, i);
      if (d != null) m.set(t.id, d);
    });
    return m;
  }, [tenants, position, getDistance]);

  /** Filter → Sort pipeline. */
  const filteredTenants = useMemo(() => {
    // ── Step 1: Filter ──────────────────────────────────────
    const filterKey = surfaceType.toUpperCase(); // 'ALL' | 'CLAY' | 'HARD' | 'GRASS'

    let result = tenants.filter((t) => {
      // Surface type
      if (filterKey !== 'ALL' && t.surfaceType !== filterKey) return false;

      // Price range — keep tenants whose cheapest court is at or below the slider
      if (t.minHourlyPrice != null && t.minHourlyPrice > priceRange) return false;

      return true;
    });

    // ── Step 2: Sort ────────────────────────────────────────
    if (sortBy === 'closest') {
      result = [...result].sort((a, b) => {
        const dA = distanceMap.get(a.id) ?? Infinity;
        const dB = distanceMap.get(b.id) ?? Infinity;
        return dA - dB;
      });
    } else if (sortBy === 'rating') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [tenants, surfaceType, priceRange, sortBy, distanceMap]);

  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      <TopNavBar />
      <main className="pt-20 min-h-screen flex flex-col md:flex-row">
        <FilterSidebar
          city={city}
          tenants={filteredTenants}
          isLoading={isLoading}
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
        />
        <ResultMap tenants={filteredTenants} />
      </main>
      <Footer />
    </div>
  );
}
