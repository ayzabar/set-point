import { useParams } from 'react-router-dom';
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { ClubIdentity } from './ClubDetail/ClubIdentity';
import { GalleryBento } from './ClubDetail/GalleryBento';
import { Facilities } from './ClubDetail/Facilities';
import { NoticeBox } from './ClubDetail/NoticeBox';
import { BookingSidebar } from './ClubDetail/Booking/BookingSidebar';
import { ClubReviews } from './ClubDetail/ClubReviews';
import { useTenantInfo, useTenantCourts } from '../api/hooks';

export default function ClubDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: tenant, isLoading, isError } = useTenantInfo(id!);
  const { data: courts } = useTenantCourts(id!);

  if (isLoading) {
    return (
      <div className="bg-surface text-on-surface min-h-screen">
        <TopNavBar />
        <main className="pt-28 pb-20 max-w-7xl mx-auto px-8 text-center">
          <p className="text-secondary text-lg py-20">Loading...</p>
        </main>
      </div>
    );
  }

  if (isError || !tenant) {
    return (
      <div className="bg-surface text-on-surface min-h-screen">
        <TopNavBar />
        <main className="pt-28 pb-20 max-w-7xl mx-auto px-8 text-center">
          <h2 className="text-2xl font-bold text-on-surface mb-2">Club not found</h2>
          <p className="text-secondary">The club you're looking for doesn't exist or has been removed.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface">
      <TopNavBar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
          {/* Left Column */}
          <section className="space-y-8">
            <ClubIdentity name={tenant.name} address={tenant.address} />
            <GalleryBento />
            <Facilities courts={courts} />
            <NoticeBox />
            <ClubReviews tenantId={id!} />
          </section>

          {/* Right Column */}
          <aside className="relative">
            <BookingSidebar />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
