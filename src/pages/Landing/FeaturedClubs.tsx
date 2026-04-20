import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClubCard } from '../../components/ClubCard';
import { useFeaturedClubs } from '../../api/hooks';
import { useReveal } from '../../hooks/useReveal';
import type { Tenant } from '../../types';

// Fallback data so the section never appears empty when backend is offline
const fallbackTenants: Tenant[] = [
  {
    id: '1',
    name: 'Elite Baseline Center',
    address: 'Riverside District',
    city: 'İstanbul',
    rating: 4.9,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCECtUWPmcUeHaL7vq4jW97N3Sl_XMBIUZqEX_oNr9Am7aazsD1oyDBkTEzaxLwz2UFBtl8IMccTr-pCwmFvEUEABWXSSKbK5zmz0X5oQMF_NKCOCBCUookbt2OndWRbP0ofw0O-MVM24ja0lKf-JDMLmeKsnHYl0G2DcuMmGTYVgWOmLJW2Dq2Hq0ebXiUyitgz7htUkyOB7ljP-AuiKw2QSoPMqyRYFAQC0Ywub1GMV80YHjOroJ6zOWbrx_l9gg552eycGX7c2Zi',
  },
  {
    id: '2',
    name: 'Urban Smash Academy',
    address: 'Downtown Core',
    city: 'Ankara',
    rating: 4.7,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuATOF7Pg9THb13v3omJ-f71McoXDouHRWlO3TYCrDdHZH2TI4NFkkWP0j9fWMb_fv1CVOGJB_NSCCMDjFRxRYHZUGaT4Ga5-SB9beMnmuAotTql9XIwFbxdPaPk02LL9vLyuRcGcA8JnZGppTwXN1I4OcFoPIK9liKQ1UWnKMP1JzQAmhU8XJzHKiDbnIZiKCXvR6I0eV6WVWzCxMu3JTE-Iibr12-uZTztbpKIV4lZ1totOjJnu9JXkQ-JrsARCVc_Nq_3qIxamt99',
  },
  {
    id: '3',
    name: 'Green Valley Estates',
    address: 'Suburban Hills',
    city: 'İzmir',
    rating: 4.8,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDtk6BPUQ2fbaAeGnZSVEZ6YI_0l-zGR0I0yGLjgLfo6L3Gh5DbX3jSOncovj9yVk_pRTl1BIoJLY6iJCTlyQxPPxEozxlWPFe8eNhVlvlaAS-69EmLoJEwfz5YRy4V4rUA_byl8DKLAyNU5Cxj7QVaVacVq2tSXBiK4c7DTZbtDoCNgYCdQR6NzaAHtY9lFgaelxX63JMp0TCVVx8xwf1VCYxVSaB0u-I8RdHxWyinKmIx5DhPA70NFvGXfwk1Sd5M0y2TpNqDk_Ef',
  },
];

export function FeaturedClubs() {
  const navigate = useNavigate();
  const { data: clubs, isLoading, isError } = useFeaturedClubs(6);

  // Use fetched data, fall back to static data if backend is down
  const tenants = clubs && clubs.length > 0 ? clubs : fallbackTenants;

  const { ref: headerRef, visible: headerVisible } = useReveal();
  const { ref: gridRef, visible: gridVisible } = useReveal();

  return (
    <section className="py-24 px-8 bg-surface">
      <div className="max-w-7xl mx-auto">
        <div ref={headerRef as React.Ref<HTMLDivElement>} className={`flex justify-between items-end mb-12 sp-reveal ${headerVisible ? 'visible' : ''}`}>
          <div>
            <span className="font-label text-sm font-bold uppercase tracking-widest text-primary mb-2 block">
              Premier Locations
            </span>
            <h2 className="text-4xl font-black tracking-tight text-on-surface">
              Featured Clubs
            </h2>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="text-primary font-bold flex items-center gap-2 hover:gap-3 transition-all"
          >
            View All Locations{' '}
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {isError && (
              <p className="text-xs text-secondary mb-4">
                Could not reach server — showing featured clubs from cache.
              </p>
            )}
            <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {tenants.map((tenant, i) => (
                <div
                  key={tenant.id}
                  className={`sp-reveal ${gridVisible ? 'visible' : ''}`}
                  style={{ transitionDelay: `${i * 0.12}s` }}
                >
                  <ClubCard tenant={tenant} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
