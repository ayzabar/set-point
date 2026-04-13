import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DateSelector } from './DateSelector';
import { CourtSelector } from './CourtSelector';
import { TimeSlotGrid } from './TimeSlotGrid';
import { CheckoutSummary } from './CheckoutSummary';
import { useBookingStore } from '../../../store/useBookingStore';
import type { Court, TimeSlot } from '../../../types';

// ── Mock Data ────────────────────────────────────────────────

const mockDates = [
  { dayLabel: 'Mon', dayNumber: 12, value: '2024-10-12' },
  { dayLabel: 'Tue', dayNumber: 13, value: '2024-10-13' },
  { dayLabel: 'Wed', dayNumber: 14, value: '2024-10-14' },
  { dayLabel: 'Thu', dayNumber: 15, value: '2024-10-15' },
  { dayLabel: 'Fri', dayNumber: 16, value: '2024-10-16' },
];

const mockCourts: Court[] = [
  {
    id: 'court-1',
    tenantId: 'club-1',
    name: 'Court 1',
    surfaceType: 'CLAY',
    isIndoor: false,
  },
  {
    id: 'court-2',
    tenantId: 'club-1',
    name: 'Court 2',
    surfaceType: 'HARD',
    isIndoor: true,
  },
];

const mockSlotsByCourt: Record<string, TimeSlot[]> = {
  'court-1': [
    {
      id: 'slot-1',
      courtId: 'court-1',
      startTime: '08:00',
      endTime: '09:00',
      price: 25,
      status: 'PENDING',
    },
    {
      id: 'slot-2',
      courtId: 'court-1',
      startTime: '09:00',
      endTime: '10:00',
      price: 25,
      status: 'AVAILABLE',
    },
    {
      id: 'slot-3',
      courtId: 'court-1',
      startTime: '10:00',
      endTime: '11:00',
      price: 25,
      status: 'CONFIRMED',
    },
    {
      id: 'slot-4',
      courtId: 'court-1',
      startTime: '11:00',
      endTime: '12:00',
      price: 25,
      status: 'AVAILABLE',
    },
    {
      id: 'slot-5',
      courtId: 'court-1',
      startTime: '12:00',
      endTime: '13:00',
      price: 28,
      status: 'AVAILABLE',
    },
    {
      id: 'slot-6',
      courtId: 'court-1',
      startTime: '13:00',
      endTime: '14:00',
      price: 25,
      status: 'AVAILABLE',
    },
  ],
  'court-2': [
    {
      id: 'slot-7',
      courtId: 'court-2',
      startTime: '08:00',
      endTime: '09:00',
      price: 30,
      status: 'AVAILABLE',
    },
    {
      id: 'slot-8',
      courtId: 'court-2',
      startTime: '09:00',
      endTime: '10:00',
      price: 30,
      status: 'CONFIRMED',
    },
    {
      id: 'slot-9',
      courtId: 'court-2',
      startTime: '10:00',
      endTime: '11:00',
      price: 30,
      status: 'AVAILABLE',
    },
    {
      id: 'slot-10',
      courtId: 'court-2',
      startTime: '11:00',
      endTime: '12:00',
      price: 35,
      status: 'PENDING',
    },
    {
      id: 'slot-11',
      courtId: 'court-2',
      startTime: '12:00',
      endTime: '13:00',
      price: 30,
      status: 'AVAILABLE',
    },
  ],
};

// ── Component ────────────────────────────────────────────────

export function BookingSidebar() {
  const navigate = useNavigate();
  const setPendingSlot = useBookingStore((s) => s.setPendingSlot);

  const [selectedDate, setSelectedDate] = useState('2024-10-12');
  const [selectedCourtId, setSelectedCourtId] = useState('court-1');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const currentSlots = mockSlotsByCourt[selectedCourtId] ?? [];
  const selectedCourt = mockCourts.find((c) => c.id === selectedCourtId);
  const selectedDateObj = mockDates.find((d) => d.value === selectedDate);

  const selectedPrice = useMemo(() => {
    if (!selectedSlotId) return null;
    const slot = currentSlots.find((s) => s.id === selectedSlotId);
    return slot ? slot.price : null;
  }, [selectedSlotId, currentSlots]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedSlotId(null);
  };

  const handleCourtChange = (courtId: string) => {
    setSelectedCourtId(courtId);
    setSelectedSlotId(null);
  };

  const handleSlotSelect = (slotId: string) => {
    setSelectedSlotId((prev) => (prev === slotId ? null : slotId));
  };

  const handleProceed = () => {
    const slot = currentSlots.find((s) => s.id === selectedSlotId);
    if (!slot) return;

    setPendingSlot({
      clubName: 'Grand Slam Elite Club',
      courtName: selectedCourt?.name ?? 'Court',
      date: selectedDateObj
        ? `${selectedDateObj.dayLabel}, Oct ${selectedDateObj.dayNumber}`
        : selectedDate,
      startTime: slot.startTime,
      endTime: slot.endTime,
      price: slot.price,
    });

    navigate('/checkout');
  };

  return (
    <div className="sticky top-28 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/10 space-y-8">
      <DateSelector
        dates={mockDates}
        selectedDate={selectedDate}
        onSelect={handleDateChange}
      />

      <CourtSelector
        courts={mockCourts}
        selectedCourtId={selectedCourtId}
        onSelect={handleCourtChange}
      />

      <TimeSlotGrid
        slots={currentSlots}
        selectedSlotId={selectedSlotId}
        onSelect={handleSlotSelect}
      />

      <CheckoutSummary selectedPrice={selectedPrice} onProceed={handleProceed} />
    </div>
  );
}
