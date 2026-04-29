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
  /** Primary court surface across this club's courts. */
  surfaceType?: 'CLAY' | 'HARD' | 'GRASS' | 'SYNTHETIC';
  /** Cheapest hourly price across this club's courts. */
  minHourlyPrice?: number;
  /** Tenant-supplied long description (added in backend Phase 1). */
  description?: string;
  /** Tenant contact phone (added in backend Phase 1). */
  phone?: string;
  /** Operating hours window (added in backend Phase 3). */
  openingHour?: number;
  closingHour?: number;
}

export interface Court {
  id: string;
  tenantId: string;
  name: string;
  surfaceType: 'CLAY' | 'HARD' | 'GRASS' | 'SYNTHETIC';
  isIndoor: boolean;
  baseHourlyPrice: number;
}

export type BookingStatus = 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE' | 'CANCELLED';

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
