import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { FilterSidebar } from './SearchResults/FilterSidebar';
import { MapPlaceholder } from './SearchResults/MapPlaceholder';

export default function SearchResults() {
  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      <TopNavBar />
      <main className="pt-20 min-h-screen flex flex-col md:flex-row">
        <FilterSidebar />
        <MapPlaceholder />
      </main>
      <Footer />
    </div>
  );
}
