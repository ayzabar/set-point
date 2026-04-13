import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { HeroSection } from './Landing/HeroSection';
import { FeaturedClubs } from './Landing/FeaturedClubs';
import { FeaturesDetail } from './Landing/FeaturesDetail';
import { CallToAction } from './Landing/CallToAction';

export default function Landing() {
  return (
    <div className="bg-surface font-body text-on-surface">
      <TopNavBar />
      <HeroSection />
      <FeaturedClubs />
      <FeaturesDetail />
      <CallToAction />
      <Footer />
    </div>
  );
}
