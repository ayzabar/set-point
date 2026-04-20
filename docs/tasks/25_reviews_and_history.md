# Task 25: User Booking History & Reviews System

**Goal:** Implement the frontend UI for users to view their past bookings, leave reviews (1-5 stars + textual comment), and display those reviews on the Club Details page.

## 1. Architectural Strategy
We want to keep the user experience seamless, avoiding unnecessary pages.
- **Displaying Reviews:** Will be integrated directly into `ClubDetail.tsx` (Left Column) like Airbnb.
- **Managing Bookings & Submitting Reviews:** Will be integrated into the existing `Profile.tsx` by adding a new "My Bookings" section or tab.

## 2. Frontend Implementation Checklist

### [ ] Step 1: Club Detail Reviews Section (`ClubReviews.tsx`)
- Inside `src/pages/ClubDetail.tsx`, append `<ClubReviews tenantId={tenant.id} />` to the left column (below `<NoticeBox />`).
- **Component Details:**
  - Needs a header showing the overall average rating and total review count.
  - Render a list/grid of `ReviewCard` components.
  - A `ReviewCard` should display: User's Avatar/Name, Star Rating (1-5 stars), timestamp (e.g., "2 weeks ago"), and the comment body.
  - If there are many reviews, consider a simple "Show More" expansion or horizontal scroll block.

### [ ] Step 2: Profile Page - Booking History
- Inside `src/pages/Profile.tsx`, reorganize the layout to support two distinct sections: **Personal Details** and **My Bookings**.
- Fetch the user's booking history: `useUserBookings()`.
- Display a list of `BookingHistoryCard`s.
  - **Upcoming Bookings:** Show a green "Upcoming" badge, Date/Time, Court Name, Club Name.
  - **Past Bookings:** Show a gray "Completed" badge.
- **Action Button:** On *Past Bookings* that do not have a review yet, display a distinct "Değerlendir" (Leave a Review) button.

### [ ] Step 3: Review Modal (`ReviewModal.tsx`)
- Triggered by clicking "Değerlendir" on a past booking in the Profile page.
- **Inputs:**
  - Star Rating Selector (Interactive 5-star row).
  - Comment box (Textarea, optional but encouraged).
- **Integration:** Calls a React Query mutation `useSubmitReview({ bookingId, rating, comment })`.
- On success, close the modal, show a Toast notification, and optimistically update the booking card to hide the "Değerlendir" button.

## 3. Backend Alignment (Mocking the API)
*Add the following hooks/mocks to `src/api/hooks.ts` so the frontend is fully functional structurally while waiting for the actual backend endpoints:*
- `useClubReviews(tenantId)`: Returns an array of `{ id, userName, userAvatar, rating, comment, createdAt }`.
- `useUserBookings()`: Returns an array of `{ id, tenantName, courtName, startTime, status, hasReviewed }`.
- `useSubmitReview()`: A mutation bridging to `POST /api/v1/bookings/{bookingId}/reviews`.

## 4. UI/UX Rules
- Strictly follow the **Tailwind CSS v4** token system of SetPoint (`bg-surface-container-low`, `text-on-surface`).
- Use the `material-symbols-outlined` font for the Star Icons. A filled star can be achieved inline with `style={{ fontVariationSettings: "'FILL' 1" }}`.
