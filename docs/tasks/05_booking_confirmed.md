# TASK 05: Booking Confirmed Page Migration

## Objective
Convert `ui_raw_html/booking_confirmed/code.html` into a React page (`BookingConfirmed.tsx`). This page represents the final success state of the booking flow.

## Reference Blueprint
**Source:** `ui_raw_html/booking_confirmed/code.html`

## Expected Component Structure

### 1. Booking Confirmed Components (`src/pages/BookingConfirmed/`)
*(Left Column of the grid)*
- `SuccessHeader.tsx`: The green checkmark icon, "Booking Confirmed" title, and subtitle.
- `QRCodeDisplay.tsx`: The QR code image and instruction text.

*(Right Column of the grid)*
- `ReservationDetails.tsx`: The header showing context (e.g., "Grand Slam Arena") and the Bento grid of details (Date, Time Slot, Court Number, Ref Number).
- `ActionButtons.tsx`: "Add to Calendar", "Share", "Save PDF", and "Back to Home".

### 2. Main Page (`src/pages/BookingConfirmed.tsx`)
```tsx
import { Footer } from '../components/Footer';
import { SuccessHeader } from './BookingConfirmed/SuccessHeader';
import { QRCodeDisplay } from './BookingConfirmed/QRCodeDisplay';
import { ReservationDetails } from './BookingConfirmed/ReservationDetails';
import { ActionButtons } from './BookingConfirmed/ActionButtons';

export default function BookingConfirmed() {
  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col">
      {/* Note: TopNavBar is intentionally SUPPRESSED per design (Transactional/Success Screen) */}
      
      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-24">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column */}
          <div className="md:col-span-5 flex flex-col space-y-6">
             <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0_12px_32px_-4px_rgba(18,28,44,0.08)] flex flex-col items-center text-center">
               <SuccessHeader />
               <QRCodeDisplay />
             </div>
          </div>
          
          {/* Right Column */}
          <div className="md:col-span-7 space-y-6">
             <ReservationDetails />
             <ActionButtons />
          </div>

        </div>
      </main>
      
      <Footer />
    </div>
  );
}
```

## State Management (Zustand Flow)
1. In `src/store/useBookingStore.ts`, ensure you can read the latest `pendingSlot` (or maybe rename/add `confirmedBooking` if you want a strict separation, but reusing the existing store data for the success screen is fine for this UI build).
2. Render data from the store in `ReservationDetails.tsx` (Date, Time, Court Name, Price). Generate a dummy Ref Number if one isn't in the store.
3. Once the user clicks "Back to Home", trigger `clearPendingSlot()` to reset the application state. Use `useNavigate` from `react-router-dom` to route them back to `/`.

## Step-by-Step Execution Plan for Claude
1. **Analyze:** Read `ui_raw_html/booking_confirmed/code.html`. Note that the `TopNavBar` is omitted on purpose in the blueprint.
2. **Build Components:**
   - Scaffold `SuccessHeader.tsx`, `QRCodeDisplay.tsx`.
   - Scaffold `ReservationDetails.tsx`. Read state from `useBookingStore`. If the store is empty, use dummy fallback data.
   - Scaffold `ActionButtons.tsx`. Setup the router link/function for the "Back to Home" button to clear state and redirect.
3. **Assemble & Route:** Create `BookingConfirmed.tsx`, import components, and add the route `/booking-confirmed` to `src/App.tsx`.
4. **Checkout Page Update (Task 04 integration):** Go back to `Checkout.tsx` or `OrderSummary.tsx`. Update the "Pay Now" button's `onClick` to actually execute `navigate('/booking-confirmed')` instead of just an `alert`.
5. **Verify:** Run through the entire flow: Landing -> Search -> Club Detail -> Checkout -> "Pay Now" -> Booking Confirmed. Verify that the final page shows the exact slot details you picked at Club Detail.
