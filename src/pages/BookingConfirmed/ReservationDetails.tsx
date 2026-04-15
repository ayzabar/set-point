import { useBookingStore, type PendingSlot } from '../../store/useBookingStore';

const fallback: PendingSlot = {
  clubName: 'Grand Slam Arena',
  courtName: 'Court #04 (Clay)',
  date: 'Saturday, Oct 12',
  startTime: '09:00',
  endTime: '11:00',
  price: 400,
  courtId: '',
  rawDate: '',
  clientSecret: '',
};

const details = (slot: PendingSlot) => [
  {
    icon: 'calendar_today',
    label: 'Date',
    value: slot.date,
  },
  {
    icon: 'schedule',
    label: 'Time Slot',
    value: `${slot.startTime} - ${slot.endTime}`,
  },
  {
    icon: 'sports_tennis',
    label: 'Court Number',
    value: slot.courtName,
  },
  {
    icon: 'confirmation_number',
    label: 'Ref Number',
    value: 'SP-882910',
  },
];

export function ReservationDetails() {
  const pendingSlot = useBookingStore((s) => s.pendingSlot);
  const slot = pendingSlot ?? fallback;

  return (
    <>
      {/* Court Geometry Header */}
      <div className="relative overflow-hidden bg-primary rounded-xl p-8 text-on-primary shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-full bg-tertiary-fixed opacity-10 translate-x-12 -skew-x-12" />
        <div className="relative z-10">
          <span className="text-xs font-label uppercase tracking-widest text-tertiary-fixed mb-2 block">
            Reservation Details
          </span>
          <h2 className="text-4xl font-bold tracking-tight">
            {slot.clubName}
          </h2>
        </div>
      </div>

      {/* Bento Grid Details */}
      <div className="grid grid-cols-2 gap-4">
        {details(slot).map((d) => (
          <div key={d.label} className="bg-surface-container-low p-6 rounded-xl">
            <span className="material-symbols-outlined text-primary mb-3">
              {d.icon}
            </span>
            <span className="block text-[10px] font-label uppercase tracking-wider text-on-secondary-container mb-1">
              {d.label}
            </span>
            <span className="block text-lg font-bold text-on-surface">
              {d.value}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
