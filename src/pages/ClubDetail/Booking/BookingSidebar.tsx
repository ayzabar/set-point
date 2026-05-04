import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DateSelector } from './DateSelector';
import { CourtSelector } from './CourtSelector';
import { TimeSlotGrid } from './TimeSlotGrid';
import { CheckoutSummary } from './CheckoutSummary';
import { useBookingStore } from '../../../store/useBookingStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTenantCourts, useTenantInfo, useCourtAvailability, useLockSlot } from '../../../api/hooks';
import { TimeSlotGridSkeleton } from '../../../components/Skeleton';
import type { TimeSlot } from '../../../types';

// ── Helpers ─────────────────────────────────────────────────

function generateDates(): { dayLabel: string; dayNumber: number; value: string }[] {
  const days: { dayLabel: string; dayNumber: number; value: string }[] = [];
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      dayLabel: labels[d.getDay()],
      dayNumber: d.getDate(),
      value: `${yyyy}-${mm}-${dd}`,
    });
  }
  return days;
}

// ── Component ───────────────────────────────────────────────

export function BookingSidebar() {
  const { id: tenantId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const setPendingSlot = useBookingStore((s) => s.setPendingSlot);
  const user = useAuthStore((s) => s.user);

  const dates = useMemo(() => generateDates(), []);
  const [selectedDate, setSelectedDate] = useState(dates[0].value);
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);
  const [selectedSlotStartTime, setSelectedSlotStartTime] = useState<string | null>(null);
  const [lockError, setLockError] = useState<string | null>(null);
  const [showLoginHint, setShowLoginHint] = useState(false);

  // Tenant & courts
  const { data: tenant } = useTenantInfo(tenantId!);
  const { data: courts } = useTenantCourts(tenantId!);

  // Auto-select first court when courts load
  const activeCourtId = selectedCourtId ?? courts?.[0]?.id ?? '';

  // Availability
  const { data: availability, isLoading: slotsLoading } = useCourtAvailability(activeCourtId, selectedDate);

  // Map backend slots to the TimeSlot shape expected by TimeSlotGrid
  const currentSlots: TimeSlot[] = useMemo(() => {
    if (!availability) return [];
    return availability.map((s, i) => ({
      id: `${activeCourtId}-${s.startTime}-${i}`,
      courtId: activeCourtId,
      startTime: s.startTime,
      endTime: s.endTime,
      price: s.price,
      status: s.status,
    }));
  }, [availability, activeCourtId]);

  const selectedPrice = useMemo(() => {
    if (!selectedSlotStartTime) return null;
    const slot = currentSlots.find((s) => s.startTime === selectedSlotStartTime);
    return slot ? slot.price : null;
  }, [selectedSlotStartTime, currentSlots]);

  // Lock mutation
  const lockMutation = useLockSlot();

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedSlotStartTime(null);
    setLockError(null);
  };

  const handleCourtChange = (courtId: string) => {
    setSelectedCourtId(courtId);
    setSelectedSlotStartTime(null);
    setLockError(null);
  };

  const handleSlotSelect = (slotId: string) => {
    const slot = currentSlots.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'AVAILABLE') return;
    setSelectedSlotStartTime((prev) => (prev === slot.startTime ? null : slot.startTime));
    setLockError(null);
    setShowLoginHint(false);
  };

  const handleProceed = () => {
    if (!selectedSlotStartTime) return;

    // Login gate
    if (!user) {
      setShowLoginHint(true);
      return;
    }

    const slot = currentSlots.find((s) => s.startTime === selectedSlotStartTime);
    if (!slot) return;

    const selectedCourt = courts?.find((c) => c.id === activeCourtId);
    const selectedDateObj = dates.find((d) => d.value === selectedDate);

    setLockError(null);

    lockMutation.mutate(
      {
        court_id: activeCourtId,
        date: selectedDate,
        start_time: slot.startTime,
      },
      {
        onSuccess: (data) => {
          setPendingSlot({
            clubName: tenant?.name ?? 'Club',
            courtName: selectedCourt?.name ?? 'Court',
            date: selectedDateObj
              ? `${selectedDateObj.dayLabel}, ${selectedDateObj.dayNumber}`
              : selectedDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
            price: slot.price,
            courtId: activeCourtId,
            rawDate: selectedDate,
            clientSecret: data.client_secret,
          });
          navigate('/checkout');
        },
        onError: (err) => {
          if ((err as any)?.response?.status === 409) {
            setLockError('Sorry, this slot was just taken!');
          } else {
            setLockError('Could not reserve the slot. Please try again.');
          }
        },
      },
    );
  };

  const selectedSlotId = selectedSlotStartTime
    ? currentSlots.find((s) => s.startTime === selectedSlotStartTime)?.id ?? null
    : null;

  return (
    <div className="sticky top-28 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/10 space-y-8">
      <DateSelector
        dates={dates}
        selectedDate={selectedDate}
        onSelect={handleDateChange}
      />

      {courts && courts.length > 0 && (
        <CourtSelector
          courts={courts}
          selectedCourtId={activeCourtId}
          onSelect={handleCourtChange}
        />
      )}

      {slotsLoading ? (
        <TimeSlotGridSkeleton count={14} />
      ) : currentSlots.length > 0 ? (
        <TimeSlotGrid
          slots={currentSlots}
          selectedSlotId={selectedSlotId}
          onSelect={handleSlotSelect}
        />
      ) : (
        <p className="text-center text-secondary py-8">No courts available yet.</p>
      )}

      {lockError && (
        <p className="text-error text-sm font-medium text-center">{lockError}</p>
      )}

      {showLoginHint && (
        <p className="text-primary text-sm font-medium text-center">
          Please sign in to book a court.
        </p>
      )}

      <CheckoutSummary
        selectedPrice={selectedPrice}
        onProceed={handleProceed}
        loading={lockMutation.isPending}
      />
    </div>
  );
}
