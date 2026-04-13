# TASK 04: Checkout & Payment Page Migration

## Objective
Convert `ui_raw_html/checkout_payment/code.html` into a React page (`Checkout.tsx`). Setup the first pieces of global state using Zustand to simulate the cart transition from the Booking page.

## Reference Blueprint
**Source:** `ui_raw_html/checkout_payment/code.html`

## Expected Component Structure

### 1. Checkout Components (`src/pages/Checkout/`)
*(Left Column of the grid)*
- `CheckoutHeader.tsx`: The "Finalize Booking" title area.
- `PaymentForm.tsx`: Credit Card input layout, logos, and CVV.
- `BillingAddress.tsx`: Address inputs.

### 2. Sidebar Component (`src/pages/Checkout/`)
*(Right Column of the grid - Order Summary)*
- `OrderSummary.tsx`: The dark `bg-primary-container` card showing the selected slot details, pricing breakdown, and the "Pay Now" button.

### 3. Main Page (`src/pages/Checkout.tsx`)
```tsx
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { CheckoutHeader } from './Checkout/CheckoutHeader';
import { PaymentForm } from './Checkout/PaymentForm';
import { BillingAddress } from './Checkout/BillingAddress';
import { OrderSummary } from './Checkout/OrderSummary';

export default function Checkout() {
  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      {/* Note: The checkout HTML uses a slightly different TopNavBar 
          with a "Back" button. Adapt TopNavBar or create CheckoutNavBar */}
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
      <Footer />
    </div>
  );
}
```

## State Management (Zustand)
As per `docs/01_FRONTEND_ARCHITECTURE.md`, we use `zustand` for pending bookings.
1. Create `src/store/useBookingStore.ts`.
2. Define a simple store:
   ```typescript
   interface BookingStore {
     pendingSlot: any | null; // Use appropriate types from index.ts
     setPendingSlot: (slot: any) => void;
     clearPendingSlot: () => void;
   }
   ```
3. Read from this store in `OrderSummary.tsx` to dynamically display the price instead of hardcoding "₺450". (If the store is empty, fallback to a dummy object so the UI still renders).

## Step-by-Step Execution Plan for Claude
1. **Zustand Setup:** Install zustand (`pnpm add zustand`) if not already present. Create `src/store/useBookingStore.ts`.
2. **Component Creation:** 
   - Build `PaymentForm.tsx` (ensure inputs are self-closing and Tailwind classes map perfectly).
   - Build `BillingAddress.tsx`.
   - Build `OrderSummary.tsx` and hook it up to the Zustand store.
3. **Navbar Adaptation:** The blueprint Navbar has a "Back to Court Selection" button and a Secure Encryption badge. Modify the existing `TopNavBar.tsx` to accept a `variant` prop (`'default' | 'checkout'`), or just create `CheckoutNavBar.tsx` to avoid messing with existing pages.
4. **Assemble & Route:** Create `Checkout.tsx`, import all parts, and add the route `/checkout` to `src/App.tsx`.
5. **Verify:** Check that the Order Summary displays data from the Zustand store (or fallback). Click "Pay Now" and ensure it either logs to the console or triggers an alert.
