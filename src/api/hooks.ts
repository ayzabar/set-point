import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from './client';
import type { Tenant, Court, Review, UserBooking } from '../types';

// ── Mock Data ──────────────────────────────────────────────
// Centralized mock objects used as fallbacks when the backend
// hasn't implemented an endpoint yet or is unreachable.

const MOCK_TENANTS: Tenant[] = [
  {
    id: 'mock-t1',
    name: 'Ankara Tennis Club',
    address: 'Atatürk Bulvarı No:12',
    city: 'Ankara',
    rating: 9.2,
    imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&q=80',
  },
  {
    id: 'mock-t2',
    name: 'Bilkent Sports Intl.',
    address: 'Bilkent Üniversitesi Kampüsü',
    city: 'Ankara',
    rating: 9.4,
    imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=400&q=80',
  },
  {
    id: 'mock-t3',
    name: 'ODTÜ Tenis Merkezi',
    address: 'ODTÜ Kampüsü',
    city: 'Ankara',
    rating: 8.5,
    imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=400&q=80',
  },
  {
    id: 'mock-t4',
    name: 'İstanbul Kortları',
    address: 'Levent Mahallesi',
    city: 'İstanbul',
    rating: 8.8,
    imageUrl: 'https://images.unsplash.com/photo-1542144582-1ba00456b5e3?w=400&q=80',
  },
];

const MOCK_COURTS: Court[] = [
  { id: 'mc1', tenantId: 'mock-t1', name: 'Clay Court A', surfaceType: 'CLAY', isIndoor: false, baseHourlyPrice: 350 },
  { id: 'mc2', tenantId: 'mock-t1', name: 'Hard Court B', surfaceType: 'HARD', isIndoor: true, baseHourlyPrice: 400 },
  { id: 'mc3', tenantId: 'mock-t2', name: 'Grass Main', surfaceType: 'GRASS', isIndoor: false, baseHourlyPrice: 500 },
];

const MOCK_AVAILABILITY: AvailabilitySlot[] = [
  { startTime: '09:00', endTime: '10:00', status: 'AVAILABLE', price: 350 },
  { startTime: '10:00', endTime: '11:00', status: 'CONFIRMED', price: 350 },
  { startTime: '11:00', endTime: '12:00', status: 'AVAILABLE', price: 350 },
  { startTime: '13:00', endTime: '14:00', status: 'AVAILABLE', price: 400 },
  { startTime: '14:00', endTime: '15:00', status: 'MAINTENANCE', price: 400 },
  { startTime: '15:00', endTime: '16:00', status: 'AVAILABLE', price: 350 },
];

const MOCK_TENANT_STATS: TenantStats = {
  total_revenue: 28500,
  total_bookings: 47,
};

const MOCK_TENANT_BOOKINGS: TenantBooking[] = [
  { booking_id: 'mb1', start_time: '2026-04-20T10:00:00Z', end_time: '2026-04-20T11:00:00Z', price: 350, status: 'CONFIRMED', court_name: 'Clay Court A', user_name: 'Ali Veli' },
  { booking_id: 'mb2', start_time: '2026-04-20T14:00:00Z', end_time: '2026-04-20T15:00:00Z', price: 400, status: 'CONFIRMED', court_name: 'Hard Court B', user_name: 'Ayşe Demir' },
  { booking_id: 'mb3', start_time: '2026-04-20T16:00:00Z', end_time: '2026-04-20T17:00:00Z', price: 350, status: 'MAINTENANCE', court_name: 'Clay Court A', user_name: '' },
];

const MOCK_PROFILE: UserProfile = {
  id: 'mock-user-1',
  name: 'Demo User',
  email: 'demo@setpoint.app',
  phone: '+90 555 123 4567',
  role: 'USER',
};

const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    userName: 'Cem Yılmaz',
    userAvatar: '',
    rating: 5,
    comment: 'Mükemmel kort kalitesi, personel çok ilgili. Kesinlikle tekrar geleceğim!',
    createdAt: '2026-04-06T14:00:00Z',
  },
  {
    id: 'r2',
    userName: 'Elif Demir',
    userAvatar: '',
    rating: 4,
    comment: 'Kortlar çok temiz ve bakımlı. Fiyatlar biraz yüksek ama kaliteye değer.',
    createdAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 'r3',
    userName: 'Ahmet Kaya',
    userAvatar: '',
    rating: 5,
    comment: 'Ankara\'nın en iyi tenis tesisi. Soyunma odaları ve duşlar tertemiz.',
    createdAt: '2026-03-15T18:00:00Z',
  },
  {
    id: 'r4',
    userName: 'Zeynep Aksoy',
    userAvatar: '',
    rating: 3,
    comment: 'Kort güzel ama otopark sorunu var. Hafta sonları çok kalabalık.',
    createdAt: '2026-02-20T09:00:00Z',
  },
];

const MOCK_USER_BOOKINGS: UserBooking[] = [
  {
    id: 'ub1',
    tenantId: 't1',
    tenantName: 'Ankara Tennis Club',
    courtName: 'Clay Court A',
    startTime: '2026-04-25T10:00:00Z',
    endTime: '2026-04-25T11:00:00Z',
    price: 350,
    status: 'UPCOMING',
    hasReviewed: false,
  },
  {
    id: 'ub2',
    tenantId: 't1',
    tenantName: 'Ankara Tennis Club',
    courtName: 'Hard Court B',
    startTime: '2026-04-28T14:00:00Z',
    endTime: '2026-04-28T15:00:00Z',
    price: 400,
    status: 'UPCOMING',
    hasReviewed: false,
  },
  {
    id: 'ub3',
    tenantId: 't2',
    tenantName: 'Bilkent Sports Intl.',
    courtName: 'Grass Main',
    startTime: '2026-04-10T16:00:00Z',
    endTime: '2026-04-10T17:00:00Z',
    price: 500,
    status: 'COMPLETED',
    hasReviewed: false,
  },
  {
    id: 'ub4',
    tenantId: 't1',
    tenantName: 'Ankara Tennis Club',
    courtName: 'Clay Court A',
    startTime: '2026-03-20T09:00:00Z',
    endTime: '2026-03-20T10:00:00Z',
    price: 350,
    status: 'COMPLETED',
    hasReviewed: true,
  },
  {
    id: 'ub5',
    tenantId: 't3',
    tenantName: 'ODTÜ Tenis Merkezi',
    courtName: 'Synthetic Court 1',
    startTime: '2026-03-05T11:00:00Z',
    endTime: '2026-03-05T12:00:00Z',
    price: 250,
    status: 'COMPLETED',
    hasReviewed: false,
  },
];

// ── Search & Tenant Hooks ───────────────────────────────────

export function useSearchTenants(city?: string) {
  return useQuery<Tenant[]>({
    queryKey: ['tenants', city ?? ''],
    queryFn: async () => {
      try {
        const params = city ? { city } : {};
        const { data } = await client.get('/tenants', { params });
        return data;
      } catch {
        return city
          ? MOCK_TENANTS.filter((t) => t.city.toLowerCase() === city.toLowerCase())
          : MOCK_TENANTS;
      }
    },
  });
}

export function useFeaturedClubs(limit = 6) {
  return useQuery<Tenant[]>({
    queryKey: ['featured-clubs'],
    queryFn: async () => {
      try {
        const { data } = await client.get('/tenants');
        return (data as Tenant[])
          .sort((a, b) => b.rating - a.rating)
          .slice(0, limit);
      } catch {
        return [...MOCK_TENANTS]
          .sort((a, b) => b.rating - a.rating)
          .slice(0, limit);
      }
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useTenantInfo(id: string) {
  return useQuery<Tenant>({
    queryKey: ['tenant', id],
    queryFn: async () => {
      try {
        const { data } = await client.get(`/tenants/${id}`);
        return data;
      } catch {
        const found = MOCK_TENANTS.find((t) => t.id === id);
        if (found) return found;
        return { ...MOCK_TENANTS[0], id, name: 'Demo Tennis Club' };
      }
    },
    enabled: !!id,
  });
}

export function useTenantCourts(id: string) {
  return useQuery<Court[]>({
    queryKey: ['tenant-courts', id],
    queryFn: async () => {
      try {
        const { data } = await client.get(`/tenants/${id}/courts`);
        return data;
      } catch {
        return MOCK_COURTS.filter((c) => c.tenantId === id).length > 0
          ? MOCK_COURTS.filter((c) => c.tenantId === id)
          : MOCK_COURTS.map((c) => ({ ...c, tenantId: id }));
      }
    },
    enabled: !!id,
  });
}

// ── Availability Hook ───────────────────────────────────────

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  status: 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE';
  price: number;
}

export function useCourtAvailability(courtId: string, date: string) {
  return useQuery<AvailabilitySlot[]>({
    queryKey: ['court-availability', courtId, date],
    queryFn: async () => {
      try {
        const { data } = await client.get(`/courts/${courtId}/availability`, {
          params: { date },
        });
        return data;
      } catch {
        return MOCK_AVAILABILITY;
      }
    },
    enabled: !!courtId && !!date,
  });
}

// ── Lock Mutation ───────────────────────────────────────────

interface LockPayload {
  court_id: string;
  date: string;
  start_time: string;
}

interface LockResponse {
  status: string;
  client_secret: string;
}

export function useLockSlot() {
  const queryClient = useQueryClient();

  return useMutation<LockResponse, Error, LockPayload>({
    mutationFn: async (payload: LockPayload) => {
      try {
        const { data } = await client.post('/bookings/lock', payload);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { status: 'LOCKED', client_secret: 'mock_cs_' + Date.now() };
      }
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
      try {
        const { data } = await client.get('/tenant/stats');
        return data;
      } catch {
        return MOCK_TENANT_STATS;
      }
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
      try {
        const params = status ? { status } : {};
        const { data } = await client.get('/tenant/bookings', { params });
        return data;
      } catch {
        return status
          ? MOCK_TENANT_BOOKINGS.filter((b) => b.status === status)
          : MOCK_TENANT_BOOKINGS;
      }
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
      try {
        const { data } = await client.post(`/tenant/courts/${court_id}/block`, body);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { block_id: 'mock_block_' + Date.now() };
      }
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
      try {
        const { data } = await client.get('/tenant/courts');
        return data;
      } catch {
        return MOCK_COURTS;
      }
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
      try {
        const { data } = await client.post('/tenant/courts', payload);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        const mock: Court = {
          id: 'mock_court_' + Date.now(),
          tenantId: 'mock-t1',
          ...payload,
        };
        MOCK_COURTS.push(mock);
        return mock;
      }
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
      try {
        const { data } = await client.put(`/tenant/courts/${id}`, body);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        const idx = MOCK_COURTS.findIndex((c) => c.id === id);
        const updated: Court = { id, tenantId: MOCK_COURTS[idx]?.tenantId ?? 'mock-t1', ...body };
        if (idx !== -1) MOCK_COURTS[idx] = updated;
        return updated;
      }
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
      try {
        const formData = new FormData();
        formData.append('image', file);
        const { data } = await client.post('/tenant/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { url: URL.createObjectURL(file) };
      }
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
      try {
        const { data } = await client.post('/auth/register', payload);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { message: 'Registration successful (mock)' };
      }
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
      try {
        const { data } = await client.get('/me');
        return data;
      } catch {
        return MOCK_PROFILE;
      }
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
      try {
        const { data } = await client.put('/me', payload);
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { ...MOCK_PROFILE, ...payload };
      }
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
      try {
        const formData = new FormData();
        formData.append('avatar', file);
        const { data } = await client.post('/me/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        return { avatar_url: URL.createObjectURL(file) };
      }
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
      try {
        const { data } = await client.get(`/tenants/${tenantId}/reviews`);
        return data;
      } catch {
        return MOCK_REVIEWS;
      }
    },
    enabled: !!tenantId,
  });
}

/** GET /bookings/me — returns the current user's bookings. */
export function useUserBookings() {
  return useQuery<UserBooking[]>({
    queryKey: ['user-bookings'],
    queryFn: async () => {
      try {
        const { data } = await client.get('/bookings/me');
        return data;
      } catch {
        return MOCK_USER_BOOKINGS;
      }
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
      try {
        const { data } = await client.post(`/bookings/${bookingId}/reviews`, { rating, comment });
        return data;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
        const idx = MOCK_USER_BOOKINGS.findIndex((b) => b.id === bookingId);
        if (idx !== -1) {
          MOCK_USER_BOOKINGS[idx] = { ...MOCK_USER_BOOKINGS[idx], hasReviewed: true };
        }
        return { id: 'mock_review_' + Date.now() };
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['club-reviews'] });
    },
  });
}
