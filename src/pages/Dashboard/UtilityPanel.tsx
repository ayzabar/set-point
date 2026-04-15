import { ImageUploader } from './ImageUploader';

interface CourtStatus {
  id: string;
  name: string;
  status: 'Busy' | 'Open' | 'Maint';
}

const courtStatuses: CourtStatus[] = [
  { id: '01', name: 'Grass Main', status: 'Busy' },
  { id: '02', name: 'Clay Court', status: 'Open' },
  { id: '03', name: 'Hard Court A', status: 'Maint' },
];

const statusStyles: Record<CourtStatus['status'], string> = {
  Busy: 'bg-emerald-100 text-emerald-800',
  Open: 'bg-slate-100 text-slate-500',
  Maint: 'bg-orange-100 text-orange-800',
};

export function UtilityPanel() {
  return (
    <div className="space-y-8">
      {/* Court Status */}
      <div className="bg-surface-container-low p-6 rounded-3xl">
        <h4 className="text-sm font-bold text-primary mb-6 flex items-center justify-between">
          Court Status
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </h4>

        <div className="space-y-4">
          {courtStatuses.map((court) => (
            <div
              key={court.id}
              className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-secondary">{court.id}</span>
                <p className="text-xs font-semibold">{court.name}</p>
              </div>
              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${statusStyles[court.status]}`}
              >
                {court.status}
              </span>
            </div>
          ))}
        </div>

        <button className="w-full mt-6 py-3 border-2 border-primary/20 text-primary text-xs font-bold rounded-xl hover:bg-primary hover:text-white transition-all">
          View All Courts
        </button>
      </div>

      {/* Club Photo Upload */}
      <ImageUploader />
    </div>
  );
}
