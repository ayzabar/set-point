import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { ScrollProgress } from '../components/ScrollProgress';
import { HeroSection } from './Landing/HeroSection';
import { StatsStrip } from './Landing/StatsStrip';
import { FeaturedClubs } from './Landing/FeaturedClubs';
import { FeaturesDetail } from './Landing/FeaturesDetail';
import { CallToAction } from './Landing/CallToAction';

export default function Landing() {
  return (
    <div className="bg-surface font-body text-on-surface">
      <ScrollProgress />
      <TopNavBar />
      <HeroSection />
      <StatsStrip />
      <FeaturedClubs />
      <FeaturesDetail />
      <CallToAction />
      <Footer />
    </div>
  );
}
