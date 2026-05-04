import { useMemo } from 'react';
import { useTenantBookings, type TenantBooking } from '../../api/hooks';
import { Skeleton } from '../../components/Skeleton';

type EventType = 'match' | 'maintenance' | 'training';

interface CourtColumn {
  name: string;
}

interface CourtEvent {
  id: string;
  title: string;
  subtitle: string;
  courtName: string;
  startHour: number;
  type: EventType;
}

const eventStyles: Record<EventType, { bg: string; border: string; titleColor: string; subtitleColor: string }> = {
  match: {
    bg: 'bg-primary-container/10',
    border: 'border-primary',
    titleColor: 'text-primary',
    subtitleColor: 'text-primary/70',
  },
  maintenance: {
    bg: 'bg-error/10 stripe-diagonal',
    border: 'border-error',
    titleColor: 'text-error',
    subtitleColor: 'text-error/70',
  },
  training: {
    bg: 'bg-tertiary-fixed/20',
    border: 'border-tertiary-fixed',
    titleColor: 'text-on-tertiary-fixed',
    subtitleColor: 'text-secondary',
  },
};

function formatHour(hour: number): string {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour > 12 ? hour - 12 : hour;
  return `${display.toString().padStart(2, '0')}:00 ${suffix}`;
}

function mapBookingToEvent(b: TenantBooking): CourtEvent {
  const date = new Date(b.start_time);
  const hour = date.getUTCHours();

  let type: EventType = 'match';
  if (b.status === 'MAINTENANCE') type = 'maintenance';

  return {
    id: b.booking_id,
    title: b.status === 'MAINTENANCE' ? 'Maintenance' : b.user_name,
    subtitle: b.status === 'MAINTENANCE' ? '' : b.status,
    courtName: b.court_name,
    startHour: hour,
    type,
  };
}

const TIME_SLOTS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

export function CalendarGrid() {
  const { data, isLoading } = useTenantBookings();
  const bookings = data?.items;

  const { courts, events, activeSlots } = useMemo(() => {
    if (!bookings || bookings.length === 0) {
      return { courts: [] as CourtColumn[], events: [] as CourtEvent[], activeSlots: TIME_SLOTS.slice(0, 3) };
    }

    const evts = bookings.map(mapBookingToEvent);
    const courtNames = [...new Set(evts.map((e) => e.courtName))].sort();
    const courtCols: CourtColumn[] = courtNames.map((name) => ({ name }));

    // Only show hours that have at least one event, plus adjacent context
    const hoursWithEvents = new Set(evts.map((e) => e.startHour));
    let minHour = Math.min(...hoursWithEvents);
    let maxHour = Math.max(...hoursWithEvents);
    minHour = Math.max(8, minHour);
    maxHour = Math.min(21, maxHour + 1);
    const slots = TIME_SLOTS.filter((h) => h >= minHour && h <= maxHour);

    return { courts: courtCols, events: evts, activeSlots: slots.length > 0 ? slots : TIME_SLOTS.slice(0, 3) };
  }, [bookings]);

  const getEvent = (courtName: string, hour: number) =>
    events.find((e) => e.courtName === courtName && e.startHour === hour);

  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-sm">
      {/* Calendar Header */}
      <div className="px-8 py-6 bg-white flex items-center justify-between border-b border-surface-container-low">
        <div className="flex items-center gap-6">
          <h3 className="text-lg font-bold text-primary">{dateLabel}</h3>
          <div className="flex items-center bg-surface-container-low rounded-lg p-1">
            <button className="p-2 hover:bg-white rounded-md transition-all">
              <span className="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button className="px-4 py-1 text-xs font-bold bg-white rounded-md shadow-sm">
              Today
            </button>
            <button className="p-2 hover:bg-white rounded-md transition-all">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-xs font-bold text-secondary uppercase tracking-widest border border-surface-container-low rounded-lg">
            Day
          </button>
          <button className="px-4 py-2 text-xs font-bold text-white bg-primary uppercase tracking-widest rounded-lg">
            Week
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 space-y-3">
          {/* 3 placeholder court columns × 5 placeholder hour rows */}
          <div className="grid grid-cols-[80px_repeat(3,_1fr)] gap-2">
            <Skeleton variant="text" className="h-3" />
            <Skeleton variant="text" className="h-3" />
            <Skeleton variant="text" className="h-3" />
            <Skeleton variant="text" className="h-3" />
          </div>
          {Array.from({ length: 5 }).map((_, row) => (
            <div key={row} className="grid grid-cols-[80px_repeat(3,_1fr)] gap-2 h-20">
              <Skeleton className="h-full" />
              <Skeleton className="h-full" />
              <Skeleton className="h-full" />
              <Skeleton className="h-full" />
            </div>
          ))}
        </div>
      ) : courts.length === 0 ? (
        <div className="p-12 text-center text-secondary">No bookings found for this period.</div>
      ) : (
        <div className="relative overflow-x-auto no-scrollbar">
          {/* Column Headers */}
          <div
            className="min-w-[800px] grid border-b border-surface-container-low"
            style={{ gridTemplateColumns: `80px repeat(${courts.length}, 1fr)` }}
          >
            <div className="p-4 border-r border-surface-container-low bg-surface-container-low/30" />
            {courts.map((court) => (
              <div
                key={court.name}
                className="p-4 border-r border-surface-container-low last:border-r-0 text-center"
              >
                <p className="text-[10px] font-bold text-secondary uppercase">{court.name}</p>
              </div>
            ))}
          </div>

          {/* Time Rows */}
          <div className="min-w-[800px] divide-y divide-surface-container-low">
            {activeSlots.map((hour) => (
              <div
                key={hour}
                className="h-24"
                style={{ display: 'grid', gridTemplateColumns: `80px repeat(${courts.length}, 1fr)` }}
              >
                {/* Time Label */}
                <div className="p-4 border-r border-surface-container-low text-[10px] font-bold text-secondary text-right pr-6">
                  {formatHour(hour)}
                </div>

                {/* Court Cells */}
                {courts.map((court, idx) => {
                  const event = getEvent(court.name, hour);
                  const isLast = idx === courts.length - 1;

                  return (
                    <div
                      key={court.name}
                      className={`p-2 ${!isLast ? 'border-r border-surface-container-low' : ''} relative group cursor-pointer hover:bg-surface-bright transition-colors`}
                    >
                      {event && (
                        <div
                          className={`absolute inset-1 ${eventStyles[event.type].bg} border-l-4 ${eventStyles[event.type].border} rounded-md p-2`}
                        >
                          <p className={`text-[11px] font-bold ${eventStyles[event.type].titleColor}`}>
                            {event.title}
                          </p>
                          {event.subtitle && (
                            <p className={`text-[9px] ${eventStyles[event.type].subtitleColor}`}>
                              {event.subtitle}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
