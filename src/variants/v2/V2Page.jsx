import { useState } from 'react';
import { CheckoutReminderModal } from '../../components/CheckoutReminderModal';
import { V2Navbar } from './V2Navbar';
import { V2Hero } from './V2Hero';
import { V2AboutSection } from './V2AboutSection';
import { V2ProductsCarousel } from './V2ProductsCarousel';
import { V2ServicesBento } from './V2ServicesBento';
import { V2TeamTestimonials } from './V2TeamTestimonials';
import { V2Footer } from './V2Footer';

export function V2Page({ onOpenLogin }) {
  const [checkoutProduct, setCheckoutProduct] = useState(null);

  return (
    <div className="min-h-screen bg-[#061129] text-white">
      <V2Navbar onOpenLogin={onOpenLogin} />
      <main>
        <V2Hero onOpenLogin={onOpenLogin} />
        <V2AboutSection />
        <V2ProductsCarousel />
        <V2ServicesBento onCheckoutProduct={setCheckoutProduct} />
        <V2TeamTestimonials />
      </main>
      <V2Footer onCheckoutProduct={setCheckoutProduct} />
      <CheckoutReminderModal
        product={checkoutProduct}
        onClose={() => setCheckoutProduct(null)}
      />
    </div>
  );
}
