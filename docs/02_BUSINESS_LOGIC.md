# BUSINESS LOGIC & SYSTEM FLOWS

## 1. Actors
- **End-User (Customer):** Searches for courts, selects a time slot, pays, and plays.
- **Tenant (Club Owner):** Manages courts, sets prices, blocks hours for maintenance, views dashboards.
- **Platform Admin:** Manages tenants, takes commissions.

## 2. The Booking Engine (Crucial)
This is the core mechanic. We must handle concurrency logically.
1. **Search:** User queries courts by City/Date.
2. **Selection:** User clicks an `Available` time slot (e.g., 18:00 - 19:00).
3. **Cart Lock (Pending):** The moment the slot is clicked, it becomes `Locked` for 10 minutes. Other users see it as unavailable.
4. **Checkout:** User completes payment. State changes to `Confirmed`.
5. **Timeout:** If payment fails or 10 mins pass, the lock is released. State reverts to `Available`.

## 3. Dynamic Pricing
Tenants can set different prices for different hours (e.g., Prime Time 18:00-22:00 is more expensive). The frontend must dynamically display the correct price based on the selected slot.
