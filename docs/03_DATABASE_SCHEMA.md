# DATABASE SCHEMA & MOCK INTERFACES

Since the Go backend is not ready, agents must use these TypeScript interfaces to generate dummy data for the UI. Place these in `src/types/index.ts`.

## 1. Core Interfaces

```typescript
export type Role = 'USER' | 'TENANT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Tenant {
  id: string;
  name: string; // e.g., "Ankara Tenis Kulübü"
  address: string;
  city: string;
  rating: number;
  imageUrl: string;
}

export interface Court {
  id: string;
  tenantId: string;
  name: string; // e.g., "Center Court", "Court 1"
  surfaceType: 'CLAY' | 'HARD' | 'GRASS' | 'SYNTHETIC';
  isIndoor: boolean;
}

export type BookingStatus = 'AVAILABLE' | 'PENDING' | 'CONFIRMED' | 'MAINTENANCE';

export interface TimeSlot {
  id: string;
  courtId: string;
  startTime: string; // ISO 8601 or HH:mm
  endTime: string;
  price: number;
  status: BookingStatus;
}
