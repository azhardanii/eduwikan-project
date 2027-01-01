import { useCatalog, useHashScroll } from '../../components/useCatalog';
import { IntroLoader } from '../../components/IntroLoader';
import { Navbar } from '../../components/Navbar';
import { HeroSection } from '../../components/HeroSection';
import { BentoMetricsSection } from '../../components/BentoMetricsSection';
import { FeatureSplitSection } from '../../components/FeatureSplitSection';
import { ProductsSection } from '../../components/ProductsSection';
import { TestimonialsSection } from '../../components/TestimonialsSection';
import { FounderContactSection } from '../../components/FounderContactSection';
import { Footer } from '../../components/Footer';

export function V3Page({ onOpenLogin, showIntro = true }) {
  const products = useCatalog();
  useHashScroll();

  return (
    <div className="min-h-screen bg-edu-ivory text-edu-ink">
      {showIntro && <IntroLoader />}
      <Navbar onOpenLogin={onOpenLogin} />
      <main className="relative overflow-x-clip">
        <HeroSection />
        <BentoMetricsSection />
        <FeatureSplitSection />
        <ProductsSection products={products} />
        <TestimonialsSection />
        <FounderContactSection />
      </main>
      <Footer products={products} />
    </div>
  );
}
