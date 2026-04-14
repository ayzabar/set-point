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

export function useLockSlot() {
  const queryClient = useQueryClient();

  return useMutation({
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

// ── Confirm Mutation ────────────────────────────────────────

interface ConfirmPayload {
  court_id: string;
  date: string;
  start_time: string;
  end_time: string;
  payment_token: string;
}

export function useConfirmBooking() {
  return useMutation<{ booking_id: string }, Error, ConfirmPayload>({
    mutationFn: async (payload: ConfirmPayload) => {
      const { data } = await client.post('/bookings/confirm', payload);
      return data;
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
