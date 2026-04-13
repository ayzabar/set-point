import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { ClubIdentity } from './ClubDetail/ClubIdentity';
import { GalleryBento } from './ClubDetail/GalleryBento';
import { Facilities } from './ClubDetail/Facilities';
import { NoticeBox } from './ClubDetail/NoticeBox';
import { BookingSidebar } from './ClubDetail/Booking/BookingSidebar';

export default function ClubDetail() {
  return (
    <div className="bg-surface text-on-surface">
      <TopNavBar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
          {/* Left Column */}
          <section className="space-y-8">
            <ClubIdentity />
            <GalleryBento />
            <Facilities />
            <NoticeBox />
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
