import { ClubCard } from '../../components/ClubCard';
import type { Tenant } from '../../types';

const mockTenants: Tenant[] = [
  {
    id: '1',
    name: 'Elite Baseline Center',
    address: 'Riverside District',
    city: 'London',
    rating: 4.9,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCECtUWPmcUeHaL7vq4jW97N3Sl_XMBIUZqEX_oNr9Am7aazsD1oyDBkTEzaxLwz2UFBtl8IMccTr-pCwmFvEUEABWXSSKbK5zmz0X5oQMF_NKCOCBCUookbt2OndWRbP0ofw0O-MVM24ja0lKf-JDMLmeKsnHYl0G2DcuMmGTYVgWOmLJW2Dq2Hq0ebXiUyitgz7htUkyOB7ljP-AuiKw2QSoPMqyRYFAQC0Ywub1GMV80YHjOroJ6zOWbrx_l9gg552eycGX7c2Zi',
  },
  {
    id: '2',
    name: 'Urban Smash Academy',
    address: 'Downtown Core',
    city: 'NYC',
    rating: 4.7,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuATOF7Pg9THb13v3omJ-f71McoXDouHRWlO3TYCrDdHZH2TI4NFkkWP0j9fWMb_fv1CVOGJB_NSCCMDjFRxRYHZUGaT4Ga5-SB9beMnmuAotTql9XIwFbxdPaPk02LL9vLyuRcGcA8JnZGppTwXN1I4OcFoPIK9liKQ1UWnKMP1JzQAmhU8XJzHKiDbnIZiKCXvR6I0eV6WVWzCxMu3JTE-Iibr12-uZTztbpKIV4lZ1totOjJnu9JXkQ-JrsARCVc_Nq_3qIxamt99',
  },
  {
    id: '3',
    name: 'Green Valley Estates',
    address: 'Suburban Hills',
    city: 'Austin',
    rating: 4.8,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDtk6BPUQ2fbaAeGnZSVEZ6YI_0l-zGR0I0yGLjgLfo6L3Gh5DbX3jSOncovj9yVk_pRTl1BIoJLY6iJCTlyQxPPxEozxlWPFe8eNhVlvlaAS-69EmLoJEwfz5YRy4V4rUA_byl8DKLAyNU5Cxj7QVaVacVq2tSXBiK4c7DTZbtDoCNgYCdQR6NzaAHtY9lFgaelxX63JMp0TCVVx8xwf1VCYxVSaB0u-I8RdHxWyinKmIx5DhPA70NFvGXfwk1Sd5M0y2TpNqDk_Ef',
  },
];

export function FeaturedClubs() {
  return (
    <section className="py-24 px-8 bg-surface">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="font-label text-sm font-bold uppercase tracking-widest text-primary mb-2 block">
              Premier Locations
            </span>
            <h2 className="text-4xl font-black tracking-tight text-on-surface">
              Featured Clubs
            </h2>
          </div>
          <button className="text-primary font-bold flex items-center gap-2 hover:gap-3 transition-all">
            View All Locations{' '}
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {mockTenants.map((tenant) => (
            <ClubCard key={tenant.id} tenant={tenant} />
          ))}
        </div>
      </div>
    </section>
  );
}
