# Task 22: Stripe Payments & Webhooks

**Goal:** Integrate real payment flows. The frontend "Pay Now" logic will communicate with Stripe Elements, while the Go backend relies purely on a secure Webhook to insert `CONFIRMED` orders into the DB.

## Step 1: Backend Stripe SDK & Setup
1. Run `go get github.com/stripe/stripe-go/v76`.
2. In `backend/internal/config`, add `StripeSecretKey` and `StripeWebhookSecret`.
3. In `main.go`, `stripe.Key = cfg.StripeSecretKey`.

## Step 2: Modify the Lock Endpoint (PaymentIntent generation)
1. In `booking_service.go` update `LockSlot()` to also return a `ClientSecret` string.
2. When the lock succeeds, look up the court dynamically (from Task 21). Calculate integer cents: `amountCents = int64(finalPrice * 100)`.
3. Call Stripe's `paymentintent.New()`. Include Metadata: `court_id`, `start_time`, `end_time`, `user_id`.
4. Return `client_secret` to the React frontend.

## Step 3: Frontend Checkout (Stripe Elements)
1. In React, install `@stripe/react-stripe-js` and `@stripe/stripe-js`.
2. On `/checkout`, read the `client_secret` provided by the locked state. Pass it to the `<Elements stripe={stripePromise} options={{clientSecret}}>` provider.
3. Replace the fake "Pay Now" mutation with `stripe.confirmPayment()`.
4. Let Stripe handle the card input and process the payment directly to Stripe's servers.

## Step 4: The Webhook `POST /api/v1/webhooks/stripe`
1. Delete the old `POST /bookings/confirm` endpoint. It is structurally unsafe.
2. Create `api.NewWebhookHandler()` managing `POST /api/v1/webhooks/stripe`.
3. **Parse & Verify:** Use `webhook.ConstructEvent()` pulling the raw body and header `Stripe-Signature` to verify authenticity against your `cfg.StripeWebhookSecret`.
4. If `event.Type == "payment_intent.succeeded"`:
   - Extract `user_id`, `court_id`, `start_time`, `end_time` from `intent.Metadata`.
   - Call `bookingService.ConfirmBooking(...)` (modified to NO LONGER receive mock tokens, but to simply run the DB Postgres insertion because Stripe already verified payment).
   - Delete the corresponding Redis lock.

## Definition of Done
- Checking out renders a real Stripe card box. 
- The DB only gets a `CONFIRMED` booking if the backend webhook receives a cryptographically signed success message from Stripe.
