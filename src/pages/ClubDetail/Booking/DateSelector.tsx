interface DateOption {
  dayLabel: string;
  dayNumber: number;
  value: string;
}

interface DateSelectorProps {
  dates: DateOption[];
  selectedDate: string;
  onSelect: (date: string) => void;
}

export function DateSelector({
  dates,
  selectedDate,
  onSelect,
}: DateSelectorProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-on-surface">Select Date</h3>
        <button className="text-primary text-xs font-bold uppercase tracking-tighter">
          View Calendar
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {dates.map((d) => {
          const isSelected = d.value === selectedDate;
          return (
            <button
              key={d.value}
              onClick={() => onSelect(d.value)}
              className={`flex-shrink-0 w-14 h-16 flex flex-col items-center justify-center rounded-lg transition-colors ${
                isSelected
                  ? 'bg-primary text-white'
                  : 'bg-surface-container hover:bg-surface-dim'
              }`}
            >
              <span
                className={`text-[10px] uppercase font-bold ${
                  isSelected ? '' : 'text-secondary'
                }`}
              >
                {d.dayLabel}
              </span>
              <span className="text-lg font-black">{d.dayNumber}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
