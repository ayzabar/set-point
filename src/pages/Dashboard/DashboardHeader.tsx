export function DashboardHeader() {
  return (
    <header className="h-24 px-12 flex items-center justify-between sticky top-0 bg-surface/80 backdrop-blur-md z-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-on-surface">
          Good morning, All England Club
        </h2>
        <p className="text-sm text-secondary font-medium uppercase tracking-widest mt-1">
          Court Operations Dashboard
        </p>
      </div>

      <div className="flex items-center gap-6">
        <button className="bg-tertiary-fixed text-on-tertiary-fixed px-6 py-2.5 rounded-lg font-bold text-sm tracking-tight flex items-center gap-2 hover:opacity-90 transition-all">
          <span
            className="material-symbols-outlined text-[20px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            block
          </span>
          Block Time
        </button>

        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </div>
    </header>
  );
}
