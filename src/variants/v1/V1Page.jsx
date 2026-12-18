import { useState } from 'react';
import { IntroLoader } from '../../components/IntroLoader';
import { Navbar } from '../../components/Navbar';
import { HeroSection } from '../../components/HeroSection';
import { BentoMetricsSection } from '../../components/BentoMetricsSection';
import { FeatureSplitSection } from '../../components/FeatureSplitSection';
import { ProductsSection } from '../../components/ProductsSection';
import { TestimonialsSection } from '../../components/TestimonialsSection';
import { FounderContactSection } from '../../components/FounderContactSection';
import { Footer } from '../../components/Footer';
import { CheckoutReminderModal } from '../../components/CheckoutReminderModal';

export function V1Page({ onOpenLogin, showIntro = true }) {
  const [checkoutProduct, setCheckoutProduct] = useState(null);

  return (
    <div className="min-h-screen bg-edu-ivory text-edu-ink">
      {showIntro && <IntroLoader />}
      <Navbar onOpenLogin={onOpenLogin} />
      <main className="relative overflow-x-clip">
        <HeroSection />
        <BentoMetricsSection />
        <FeatureSplitSection />
        <ProductsSection onCheckoutProduct={setCheckoutProduct} />
        <TestimonialsSection />
        <FounderContactSection />
      </main>
      <Footer onCheckoutProduct={setCheckoutProduct} />
      <CheckoutReminderModal
        product={checkoutProduct}
        onClose={() => setCheckoutProduct(null)}
      />
    </div>
  );
}
