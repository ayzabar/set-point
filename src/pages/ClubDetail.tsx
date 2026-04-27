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

function ClubDetailSkeleton() {
  const shimmer =
    'animate-pulse bg-gradient-to-r from-surface-container via-surface-container-high to-surface-container';

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <TopNavBar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
          <section className="space-y-8">
            {/* Identity row */}
            <div className="space-y-3">
              <div className={`h-8 w-2/3 rounded-lg ${shimmer}`} />
              <div className={`h-4 w-1/2 rounded ${shimmer}`} />
            </div>

            {/* Gallery */}
            <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[500px]">
              <div className={`col-span-3 row-span-2 rounded-xl ${shimmer}`} />
              <div className={`col-span-1 row-span-1 rounded-xl ${shimmer}`} />
              <div className={`col-span-1 row-span-1 rounded-xl ${shimmer}`} />
            </div>

            {/* Body sections */}
            <div className={`h-32 rounded-xl ${shimmer}`} />
            <div className={`h-24 rounded-xl ${shimmer}`} />
            <div className={`h-48 rounded-xl ${shimmer}`} />
          </section>

          <aside>
            <div className={`h-[600px] rounded-xl ${shimmer}`} />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function ClubDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: tenant, isLoading, isError } = useTenantInfo(id!);
  const { data: courts } = useTenantCourts(id!);

  if (isLoading) {
    return <ClubDetailSkeleton />;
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
            <GalleryBento imageUrl={tenant.imageUrl} tenantName={tenant.name} />
            <Facilities courts={courts} />
            <NoticeBox description={tenant.description} phone={tenant.phone} />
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
