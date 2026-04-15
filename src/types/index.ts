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
