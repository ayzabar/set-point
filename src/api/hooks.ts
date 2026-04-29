import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from './client';
import type { Tenant, Court, Review, UserBooking } from '../types';

// ── Pagination envelope ─────────────────────────────────────

/**
 * Backend pagination envelope returned by `GET /tenants` and
 * `GET /tenant/bookings` (added in backend Phase 3). The API may also still
 * return a bare array for non-paginated endpoints, so callers should
 * normalise via `unwrapPage` below.
 */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

/**
 * Tolerantly read a list response. Returns the array of items whether the
 * server replied with the new `{items, meta}` envelope or the legacy bare
 * array — keeps us from breaking if either side rolls back independently.
 */
function unwrapPage<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object' && 'items' in data) {
    const items = (data as { items?: unknown }).items;
    if (Array.isArray(items)) return items as T[];
  }
  return [];
}

// ── Search & Tenant Hooks ───────────────────────────────────

export function useSearchTenants(city?: string) {
  return useQuery<Tenant[]>({
    queryKey: ['tenants', city ?? ''],
    queryFn: async () => {
      const params = city ? { city } : {};
      const { data } = await client.get('/tenants', { params });
      return unwrapPage<Tenant>(data);
    },
  });
}

export function useFeaturedClubs(limit = 6) {
  return useQuery<Tenant[]>({
    queryKey: ['featured-clubs'],
    queryFn: async () => {
      const { data } = await client.get('/tenants');
      return unwrapPage<Tenant>(data)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit);
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useTenantInfo(id: string) {
  return useQuery<Tenant>({
    queryKey: ['tenant', id],
    queryFn: async () => {
      const { data } = await client.get(`/tenants/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useTenantCourts(id: string) {
  return useQuery<Court[]>({
    queryKey: ['tenant-courts', id],
    queryFn: async () => {
      const { data } = await client.get(`/tenants/${id}/courts`);
      return data;
    },
    enabled: !!id,
  });
}

// ── Availability Hook ───────────────────────────────────────

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  status: 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE' | 'CANCELLED';
  price: number;
}

export function useCourtAvailability(courtId: string, date: string) {
  return useQuery<AvailabilitySlot[]>({
    queryKey: ['court-availability', courtId, date],
    queryFn: async () => {
      const { data } = await client.get(`/courts/${courtId}/availability`, {
        params: { date },
      });
      return data;
    },
    enabled: !!courtId && !!date,
  });
}

// ── Lock Mutation ───────────────────────────────────────────

interface LockPayload {
  court_id: string;
  date: string;
  start_time: string;
  /** Slot length in minutes. Backend accepts 30, 60, 90, 120; defaults to 60 when omitted. */
  duration_min?: number;
}

interface LockResponse {
  status: string;
  client_secret: string;
}

export function useLockSlot() {
  const queryClient = useQueryClient();

  return useMutation<LockResponse, Error, LockPayload>({
    mutationFn: async (payload: LockPayload) => {
      const { data } = await client.post('/bookings/lock', payload);
      return data;
    },
    onError: (_err, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['court-availability', variables.court_id, variables.date],
      });
    },
  });
}

// ── Tenant Dashboard Hooks ──────────────────────────────────

export interface TenantStats {
  total_revenue: number;
  total_bookings: number;
}

export function useTenantStats() {
  return useQuery<TenantStats>({
    queryKey: ['tenant-stats'],
    queryFn: async () => {
      const { data } = await client.get('/tenant/stats');
      return data;
    },
  });
}

export interface TenantBooking {
  booking_id: string;
  start_time: string;
  end_time: string;
  price: number;
  status: string;
  court_name: string;
  user_name: string;
}

export function useTenantBookings(status?: string) {
  return useQuery<TenantBooking[]>({
    queryKey: ['tenant-bookings', status ?? ''],
    queryFn: async () => {
      const params = status ? { status } : {};
      const { data } = await client.get('/tenant/bookings', { params });
      return unwrapPage<TenantBooking>(data);
    },
  });
}

interface BlockCourtPayload {
  court_id: string;
  date: string;
  start_time: string;
  end_time: string;
}

export function useBlockCourt() {
  const queryClient = useQueryClient();

  return useMutation<{ block_id: string }, Error, BlockCourtPayload>({
    mutationFn: async ({ court_id, ...body }: BlockCourtPayload) => {
      const { data } = await client.post(`/tenant/courts/${court_id}/block`, body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['court-availability'] });
    },
  });
}

// ── Tenant-owned Court Management Hooks ────────────────────

/** GET /tenant/courts — returns courts belonging to the authenticated tenant. */
export function useOwnCourts() {
  return useQuery<Court[]>({
    queryKey: ['own-courts'],
    queryFn: async () => {
      const { data } = await client.get('/tenant/courts');
      return data;
    },
  });
}

interface AddCourtPayload {
  name: string;
  surfaceType: Court['surfaceType'];
  isIndoor: boolean;
  baseHourlyPrice: number;
}

/** POST /tenant/courts — create a new court. */
export function useAddCourt() {
  const queryClient = useQueryClient();

  return useMutation<Court, Error, AddCourtPayload>({
    mutationFn: async (payload: AddCourtPayload) => {
      const { data } = await client.post('/tenant/courts', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['own-courts'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-courts'] });
    },
  });
}

interface UpdateCourtPayload extends AddCourtPayload {
  id: string;
}

/** PUT /tenant/courts/:id — update an existing court. */
export function useUpdateCourt() {
  const queryClient = useQueryClient();

  return useMutation<Court, Error, UpdateCourtPayload>({
    mutationFn: async ({ id, ...body }: UpdateCourtPayload) => {
      const { data } = await client.put(`/tenant/courts/${id}`, body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['own-courts'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-courts'] });
    },
  });
}

/** DELETE /tenant/courts/:id — delete a court. */
export function useDeleteCourt() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await client.delete(`/tenant/courts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['own-courts'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-courts'] });
    },
  });
}

// ── Image Upload Hook ──────────────────────────────────────

export function useUploadClubImage() {
  const queryClient = useQueryClient();

  return useMutation<{ url: string }, Error, File>({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await client.post('/tenant/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      queryClient.invalidateQueries({ queryKey: ['tenant'] });
    },
  });
}

// ── Auth: Signup ────────────────────────────────────────────

interface SignupPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export function useSignup() {
  return useMutation<{ message: string }, Error, SignupPayload>({
    mutationFn: async (payload: SignupPayload) => {
      const { data } = await client.post('/auth/register', payload);
      return data;
    },
  });
}

// ── Profile Hooks ───────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar_url?: string;
}

export function useProfile() {
  return useQuery<UserProfile>({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await client.get('/me');
      return data;
    },
  });
}

interface UpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<UserProfile, Error, UpdateProfilePayload>({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const { data } = await client.put('/me', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation<{ avatar_url: string }, Error, File>({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await client.post('/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

// ── Reviews & Booking History Hooks ────────────────────────

/** GET /tenants/:id/reviews — returns reviews for a club. */
export function useClubReviews(tenantId: string) {
  return useQuery<Review[]>({
    queryKey: ['club-reviews', tenantId],
    queryFn: async () => {
      const { data } = await client.get(`/tenants/${tenantId}/reviews`);
      return data;
    },
    enabled: !!tenantId,
  });
}

/** GET /bookings/me — returns the current user's bookings. */
export function useUserBookings() {
  return useQuery<UserBooking[]>({
    queryKey: ['user-bookings'],
    queryFn: async () => {
      const { data } = await client.get('/bookings/me');
      return data;
    },
  });
}

interface SubmitReviewPayload {
  bookingId: string;
  rating: number;
  comment: string;
}

/** POST /bookings/:id/reviews — submit a review for a past booking. */
export function useSubmitReview() {
  const queryClient = useQueryClient();

  return useMutation<{ id: string }, Error, SubmitReviewPayload>({
    mutationFn: async ({ bookingId, rating, comment }: SubmitReviewPayload) => {
      const { data } = await client.post(`/bookings/${bookingId}/reviews`, { rating, comment });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['club-reviews'] });
    },
  });
}
