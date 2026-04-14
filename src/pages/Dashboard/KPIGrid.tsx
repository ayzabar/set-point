import { useTenantStats } from '../../api/hooks';

const sparklineHeights = ['40%', '60%', '45%', '80%', '100%', '70%', '55%'];

function formatCurrency(n: number): string {
  return `₺${n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function KPIGrid() {
  const { data: stats, isLoading } = useTenantStats();

  const revenue = stats?.total_revenue ?? 0;
  const bookings = stats?.total_bookings ?? 0;

  return (
    <section className="px-12 py-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Total Bookings */}
      <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-secondary">
            Monthly Bookings
          </p>
          <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-[10px] font-bold">
            This Month
          </span>
        </div>
        <div className="flex items-end gap-3">
          <span className="text-4xl font-black tracking-tighter text-on-surface">
            {isLoading ? '...' : bookings}
          </span>
          <span className="text-sm text-secondary mb-1">confirmed</span>
        </div>
        <div className="mt-6 h-1 w-full bg-surface-container-low rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.min(bookings * 2, 100)}%` }}
          />
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-secondary">
            Monthly Revenue
          </p>
          <span className="material-symbols-outlined text-primary">trending_up</span>
        </div>
        <div className="flex items-end gap-3">
          <span className="text-4xl font-black tracking-tighter text-on-surface">
            {isLoading ? '...' : formatCurrency(revenue)}
          </span>
        </div>
        <div className="mt-6 flex items-end gap-1 h-12">
          {sparklineHeights.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-sm ${i === 4 ? 'bg-primary' : 'bg-surface-container-high'}`}
              style={{ height: h }}
            />
          ))}
        </div>
      </div>

      {/* Court Utilization */}
      <div className="bg-surface-container-lowest p-8 rounded-2xl shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-secondary mb-4">
            Utilization
          </p>
          <span className="text-4xl font-black tracking-tighter text-on-surface">88%</span>
          <p className="text-[10px] text-secondary mt-2">Peak hour performance</p>
        </div>
        <div className="relative w-20 h-20">
          <svg className="w-full h-full -rotate-90">
            <circle
              className="text-surface-container-low"
              cx="40"
              cy="40"
              r="32"
              fill="transparent"
              stroke="currentColor"
              strokeWidth={8}
            />
            <circle
              className="text-tertiary-fixed"
              cx="40"
              cy="40"
              r="32"
              fill="transparent"
              stroke="currentColor"
              strokeDasharray="201"
              strokeDashoffset="24"
              strokeWidth={8}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-xl">sports_tennis</span>
          </div>
        </div>
      </div>
    </section>
  );
}
