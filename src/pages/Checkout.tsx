import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { CheckoutHeader } from './Checkout/CheckoutHeader';
import { PaymentForm } from './Checkout/PaymentForm';
import { BillingAddress } from './Checkout/BillingAddress';
import { OrderSummary } from './Checkout/OrderSummary';
import { useBookingStore } from '../store/useBookingStore';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

export default function Checkout() {
  const navigate = useNavigate();
  const pendingSlot = useBookingStore((s) => s.pendingSlot);

  useEffect(() => {
    if (!pendingSlot) {
      navigate('/', { replace: true });
    }
  }, [pendingSlot, navigate]);

  const options = useMemo(
    () =>
      pendingSlot?.clientSecret
        ? { clientSecret: pendingSlot.clientSecret }
        : undefined,
    [pendingSlot?.clientSecret],
  );

  if (!pendingSlot || !options) return null;

  return (
    <Elements stripe={stripePromise} options={options}>
      <div className="bg-surface font-body text-on-surface antialiased">
        <TopNavBar variant="checkout" />

        <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto min-h-screen">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-8">
              <CheckoutHeader />
              <PaymentForm />
              <BillingAddress />
            </div>

            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <OrderSummary />
            </aside>
          </div>
        </main>

        {/* Ambient background glow */}
        <div className="fixed bottom-0 right-0 w-1/4 h-64 -z-10 opacity-10 blur-3xl pointer-events-none">
          <div className="w-full h-full bg-tertiary-fixed rounded-full" />
        </div>

        <Footer />
      </div>
    </Elements>
  );
}
