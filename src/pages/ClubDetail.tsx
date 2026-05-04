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
import { Skeleton } from '../components/Skeleton';

function ClubDetailSkeleton() {
  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <TopNavBar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
          <section className="space-y-8">
            {/* Identity */}
            <div className="space-y-3">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>

            {/* Bento gallery */}
            <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[500px]">
              <Skeleton className="col-span-3 row-span-2 h-full" />
              <Skeleton className="col-span-1 row-span-1 h-full" />
              <Skeleton className="col-span-1 row-span-1 h-full" />
            </div>

            {/* Facilities */}
            <div className="space-y-3">
              <Skeleton variant="text" className="w-32 h-4" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            </div>

            {/* About */}
            <div className="bg-surface-container-low border-l-4 border-outline-variant/40 p-6 rounded-r-xl space-y-3">
              <Skeleton variant="text" className="w-40 h-4" />
              <Skeleton variant="text" className="w-full" />
              <Skeleton variant="text" className="w-5/6" />
              <Skeleton variant="text" className="w-3/4" />
            </div>

            {/* Reviews */}
            <div className="space-y-4">
              <Skeleton variant="text" className="w-24 h-5" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          </section>

          <aside>
            <Skeleton className="h-[600px] w-full" />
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
