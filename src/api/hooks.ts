import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import client from './client';
import type { Tenant, Court } from '../types';

// ── Search & Tenant Hooks ───────────────────────────────────

export function useSearchTenants(city?: string) {
  return useQuery<Tenant[]>({
    queryKey: ['tenants', city ?? ''],
    queryFn: async () => {
      const params = city ? { city } : {};
      const { data } = await client.get('/tenants', { params });
      return data;
    },
  });
}

export function useFeaturedClubs(limit = 6) {
  return useQuery<Tenant[]>({
    queryKey: ['featured-clubs'],
    queryFn: async () => {
      const { data } = await client.get('/tenants');
      // Backend returns all tenants sorted by name; re-sort by rating descending
      // and take top N for the featured section
      return (data as Tenant[])
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit);
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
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
  status: 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE';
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
      return data;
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
      const { data } = await client.post('/auth/signup', payload);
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
      const { data } = await client.get('/auth/me');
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
      const { data } = await client.put('/auth/me', payload);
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
      const { data } = await client.post('/auth/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

