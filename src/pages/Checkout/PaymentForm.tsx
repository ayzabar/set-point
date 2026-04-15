import { PaymentElement } from '@stripe/react-stripe-js';

export function PaymentForm() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
          01. Payment Method
        </h2>
      </div>

      <div className="bg-surface-container-lowest p-8 rounded-xl sunlight-shadow">
        <PaymentElement />
      </div>
    </section>
  );
}
