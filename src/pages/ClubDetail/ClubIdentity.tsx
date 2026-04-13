export function ClubIdentity() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <h1 className="text-4xl font-black tracking-tighter text-on-surface">
          Grand Slam Elite Club
        </h1>
        <span
          className="material-symbols-outlined text-primary text-2xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          verified
        </span>
      </div>
      <p className="text-on-surface-variant flex items-center gap-2">
        <span className="material-symbols-outlined text-sm">location_on</span>
        824 Court Side Dr, Wimbledon, London SW19
      </p>
    </div>
  );
}
