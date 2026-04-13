interface Court {
  id: number;
  name: string;
}

type EventType = 'match' | 'maintenance' | 'training';

interface CourtEvent {
  id: number;
  title: string;
  subtitle: string;
  courtId: number;
  startHour: number; // 8 = 08:00, 9 = 09:00, etc.
  type: EventType;
}

const courts: Court[] = [
  { id: 1, name: 'Court 1' },
  { id: 2, name: 'Court 2' },
  { id: 3, name: 'Court 3' },
  { id: 4, name: 'Court 4' },
  { id: 5, name: 'Court 5' },
];

const events: CourtEvent[] = [
  { id: 1, title: 'Roger Federer', subtitle: 'Single Match', courtId: 1, startHour: 8, type: 'match' },
  { id: 2, title: 'Maintenance', subtitle: '', courtId: 3, startHour: 8, type: 'maintenance' },
  { id: 3, title: 'Serena Williams', subtitle: 'Private Lesson', courtId: 2, startHour: 9, type: 'match' },
  { id: 4, title: 'Novak Djokovic', subtitle: 'Training', courtId: 4, startHour: 9, type: 'match' },
  { id: 5, title: 'Active Session', subtitle: 'R. Nadal', courtId: 1, startHour: 10, type: 'training' },
  { id: 6, title: 'Club Tournament', subtitle: 'Semi-Finals', courtId: 5, startHour: 10, type: 'match' },
];

const timeSlots = [8, 9, 10];

const eventStyles: Record<EventType, { bg: string; border: string; titleColor: string; subtitleColor: string }> = {
  match: {
    bg: 'bg-primary-container/10',
    border: 'border-primary',
    titleColor: 'text-primary',
    subtitleColor: 'text-primary/70',
  },
  maintenance: {
    bg: 'bg-secondary-container/20',
    border: 'border-secondary',
    titleColor: 'text-secondary',
    subtitleColor: 'text-secondary/70',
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

export function CalendarGrid() {
  const getEvent = (courtId: number, hour: number) =>
    events.find((e) => e.courtId === courtId && e.startHour === hour);

  return (
    <div className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-sm">
      {/* Calendar Header */}
      <div className="px-8 py-6 bg-white flex items-center justify-between border-b border-surface-container-low">
        <div className="flex items-center gap-6">
          <h3 className="text-lg font-bold text-primary">April 24, 2024</h3>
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

      {/* Grid */}
      <div className="relative overflow-x-auto no-scrollbar">
        {/* Column Headers */}
        <div className="min-w-[800px] grid grid-cols-6 border-b border-surface-container-low">
          <div className="p-4 border-r border-surface-container-low bg-surface-container-low/30" />
          {courts.map((court) => (
            <div
              key={court.id}
              className="p-4 border-r border-surface-container-low last:border-r-0 text-center"
            >
              <p className="text-[10px] font-bold text-secondary uppercase">{court.name}</p>
            </div>
          ))}
        </div>

        {/* Time Rows */}
        <div className="min-w-[800px] divide-y divide-surface-container-low">
          {timeSlots.map((hour) => (
            <div key={hour} className="grid grid-cols-6 h-24">
              {/* Time Label */}
              <div className="p-4 border-r border-surface-container-low text-[10px] font-bold text-secondary text-right pr-6">
                {formatHour(hour)}
              </div>

              {/* Court Cells */}
              {courts.map((court, idx) => {
                const event = getEvent(court.id, hour);
                const isLast = idx === courts.length - 1;

                return (
                  <div
                    key={court.id}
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
    </div>
  );
}
