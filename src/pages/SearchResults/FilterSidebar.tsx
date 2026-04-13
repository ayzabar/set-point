import { useState } from 'react';
import { SearchResultCard } from '../../components/SearchResultCard';
import type { Tenant } from '../../types';

type SurfaceFilter = 'All' | 'Clay' | 'Hard' | 'Grass';

const mockTenants: (Tenant & {
  price: number;
  ratingLabel: string;
  highlighted?: boolean;
  verified?: boolean;
})[] = [
  {
    id: '1',
    name: 'Ankara Tennis Club',
    address: 'Çankaya',
    city: 'Ankara',
    rating: 8.9,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCtVOH61Tmw0s2uc9L0ZglkpVrkR-XDmqL4m2QuxoNxqVsJqhUygj3SuXAcc5EZc-d94mOfINMUkpwKoFWqJivfC1tS5RUkIJYOtco7uL83pi4D9NNbCbC0fnFblVx2bUocfc5b2TDYuFGUuxyw3-tT3ugaiyASAXT_07oiL8v1RExc7mafDLK_LvP7avXszCgBbt6nHLzKQbD5Rfr7iznF_fpXaNRAL61tbVjOeCmWnp3EVZ1NCo3dlYrB1g4Jy1CSIOvEK5NmN-FP',
    price: 350,
    ratingLabel: '8.9 Very Good',
  },
  {
    id: '2',
    name: 'Bilkent Sports International',
    address: 'Bilkent',
    city: 'Ankara',
    rating: 9.4,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAouDntGIwAZjZL8IxFWOXWQZV4ahKe-4fw29oEj1kwZkIlPpGUHlfq8sunA5Xv7vIxQ1gzdc-zUksdukD9X27MDruNjLAFvN1csahmehUhXnt0pFPEElInQM-u1VF25GrgQz_GmbBkJSAWvZsPWyvwcAg3NBRD8gCbdvGIRoOUs8EejCfujqXTNWju6kaIfBovMyMUm03eOTJjLTWlPGX4CoV7UzE1k0HitSnVZvlVrTuecc3sZhrKTnqpq3E3NI7NrU9x8laPksyX',
    price: 450,
    ratingLabel: '9.4 Exceptional',
    highlighted: true,
    verified: true,
  },
  {
    id: '3',
    name: 'METU Tennis Courts',
    address: 'ODTÜ Campus',
    city: 'Ankara',
    rating: 8.2,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDnQVpLYG-_pma9uTZ35Z1vLRGmto3kV__5CE8vXt4xtHbrStL_0QJgZQ54Ywe8c4ppKvlGM6Rc4dARlsQL8LhYrF5k4ndxoL1LUiKlxrJTD7fYvaNmgxokzNhQO9mVekSW1m5FxdWCrBK33pGeXFAJR3ehVqmnb7GkdnQ5YP7xZcz_Qd61zbuTYiCbUKKQ7DuIAD9dqshz_CTjxH0K5BVIijPpONQnBMHmPH5IrGs2ctgGR_A02_S93du5Wfs8c1GXYyLGBgIbX06Y',
    price: 200,
    ratingLabel: '8.2 Good',
  },
];

export function FilterSidebar() {
  const [searchQuery, setSearchQuery] = useState('Ankara, Turkey');
  const [surfaceType, setSurfaceType] = useState<SurfaceFilter>('Clay');
  const [priceRange, setPriceRange] = useState(500);

  const surfaceOptions: SurfaceFilter[] = ['Clay', 'Hard', 'Grass'];

  return (
    <aside className="w-full md:w-[420px] bg-surface-container-low p-6 h-auto md:h-[calc(100vh-80px)] overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-on-surface mb-2">
          Tennis Courts in Ankara
        </h1>
        <p className="text-sm text-secondary font-medium uppercase tracking-wider">
          {mockTenants.length} Premium Courts Found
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
          onChange={(e) => {
            setSearchQuery(e.target.value);
            console.log('[Filter] Search:', e.target.value);
          }}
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
                onClick={() => {
                  setSurfaceType(surface);
                  console.log('[Filter] Surface:', surface);
                }}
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
              onChange={(e) => {
                setPriceRange(Number(e.target.value));
                console.log('[Filter] Price:', e.target.value);
              }}
            />
            <div className="flex justify-between mt-2 text-xs font-medium text-secondary">
              <span>100 ₺</span>
              <span>1000 ₺</span>
            </div>
          </div>
        </div>

        {/* Result Cards */}
        <div className="pt-4 space-y-4">
          {mockTenants.map((t) => (
            <SearchResultCard
              key={t.id}
              tenant={t}
              price={t.price}
              ratingLabel={t.ratingLabel}
              highlighted={t.highlighted}
              verified={t.verified}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
