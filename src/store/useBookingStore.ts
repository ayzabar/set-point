import { create } from 'zustand';

export interface PendingSlot {
  clubName: string;
  courtName: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
}

interface BookingStore {
  pendingSlot: PendingSlot | null;
  setPendingSlot: (slot: PendingSlot) => void;
  clearPendingSlot: () => void;
}

export const useBookingStore = create<BookingStore>((set) => ({
  pendingSlot: null,
  setPendingSlot: (slot) => set({ pendingSlot: slot }),
  clearPendingSlot: () => set({ pendingSlot: null }),
}));
