export type Role = 'USER' | 'TENANT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Tenant {
  id: string;
  name: string;
  address: string;
  city: string;
  rating: number;
  imageUrl: string;
  latitude?: number;
  longitude?: number;
  /** Primary court surface — provided by backend, or mock-assigned client-side for filtering. */
  surfaceType?: 'CLAY' | 'HARD' | 'GRASS' | 'SYNTHETIC';
  /** Cheapest hourly price across courts — provided by backend, or mock-assigned client-side. */
  minHourlyPrice?: number;
}

export interface Court {
  id: string;
  tenantId: string;
  name: string;
  surfaceType: 'CLAY' | 'HARD' | 'GRASS' | 'SYNTHETIC';
  isIndoor: boolean;
  baseHourlyPrice: number;
}

export type BookingStatus = 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE';

export interface TimeSlot {
  id: string;
  courtId: string;
  startTime: string;
  endTime: string;
  price: number;
  status: BookingStatus;
}

export interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface UserBooking {
  id: string;
  tenantId: string;
  tenantName: string;
  courtName: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'UPCOMING' | 'COMPLETED' | 'CANCELLED';
  hasReviewed: boolean;
}
