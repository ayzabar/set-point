import type { TimeSlot } from '../../../types';

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedSlotId: string | null;
  onSelect: (slotId: string) => void;
}

export function TimeSlotGrid({
  slots,
  selectedSlotId,
  onSelect,
}: TimeSlotGridProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-on-surface">Available Slots</h3>
        <span className="text-xs text-secondary italic">GMT+0</span>
      </div>

      <div className="space-y-2 h-[300px] overflow-y-auto pr-2 no-scrollbar">
        {slots.map((slot) => {
          const timeLabel = `${slot.startTime} - ${slot.endTime}`;
          const priceLabel = `₺${slot.price.toFixed(0)}`;
          const isSelected = slot.id === selectedSlotId;

          // LOCKED
          if (slot.status === 'PENDING') {
            return (
              <div
                key={slot.id}
                className="p-4 rounded-lg bg-primary-fixed-dim/20 flex justify-between items-center border border-primary-fixed-dim/30"
              >
                <span className="font-bold text-on-primary-fixed">
                  {timeLabel}
                </span>
                <span className="text-[10px] font-bold uppercase bg-primary-container text-white px-2 py-1 rounded">
                  Locked
                </span>
              </div>
            );
          }

          // BOOKED
          if (slot.status === 'CONFIRMED') {
            return (
              <div
                key={slot.id}
                className="p-4 rounded-lg bg-surface-dim/40 flex justify-between items-center opacity-60"
              >
                <span className="font-bold text-secondary line-through">
                  {timeLabel}
                </span>
                <span className="text-[10px] font-bold uppercase">Booked</span>
              </div>
            );
          }

          // MAINTENANCE
          if (slot.status === 'MAINTENANCE') {
            return (
              <div
                key={slot.id}
                className="p-4 rounded-lg bg-error-container/20 flex justify-between items-center opacity-50"
              >
                <span className="font-bold text-secondary line-through">
                  {timeLabel}
                </span>
                <span className="text-[10px] font-bold uppercase text-error">
                  Maintenance
                </span>
              </div>
            );
          }

          // AVAILABLE — either selected or default
          if (isSelected) {
            return (
              <button
                key={slot.id}
                onClick={() => onSelect(slot.id)}
                className="w-full p-4 rounded-lg bg-tertiary-fixed/10 border-2 border-tertiary-fixed flex justify-between items-center"
              >
                <span className="font-bold text-on-surface">{timeLabel}</span>
                <span className="text-on-tertiary-fixed font-black">
                  {priceLabel}
                </span>
              </button>
            );
          }

          return (
            <button
              key={slot.id}
              onClick={() => onSelect(slot.id)}
              className="w-full p-4 rounded-lg bg-white border border-outline-variant/20 flex justify-between items-center hover:border-tertiary-fixed transition-all group active:scale-[0.98]"
            >
              <span className="font-bold text-on-surface">{timeLabel}</span>
              <span className="text-primary font-bold group-hover:hidden">
                {priceLabel}
              </span>
              <span className="hidden group-hover:block text-on-tertiary-fixed font-black px-3 py-1 bg-tertiary-fixed rounded-full text-xs">
                SELECT SLOT
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
