import type { Court } from '../../../types';

interface CourtSelectorProps {
  courts: Court[];
  selectedCourtId: string;
  onSelect: (courtId: string) => void;
}

const surfaceLabels: Record<Court['surfaceType'], string> = {
  CLAY: 'Clay',
  HARD: 'Hard',
  GRASS: 'Grass',
  SYNTHETIC: 'Synthetic',
};

export function CourtSelector({
  courts,
  selectedCourtId,
  onSelect,
}: CourtSelectorProps) {
  return (
    <div>
      <h3 className="font-bold text-on-surface mb-4">Select Court</h3>
      <div className="grid grid-cols-2 gap-2">
        {courts.map((court) => {
          const isSelected = court.id === selectedCourtId;
          return (
            <button
              key={court.id}
              onClick={() => onSelect(court.id)}
              className={`py-3 px-4 rounded-lg text-left transition-colors ${
                isSelected
                  ? 'bg-primary text-white'
                  : 'bg-surface-container text-on-surface hover:bg-surface-dim'
              }`}
            >
              <p className="text-[10px] font-bold uppercase opacity-70">
                {court.name}
              </p>
              <p className="font-black">{surfaceLabels[court.surfaceType]}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
