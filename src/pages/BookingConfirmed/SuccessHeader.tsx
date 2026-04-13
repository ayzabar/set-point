export function SuccessHeader() {
  return (
    <>
      <div className="w-20 h-20 bg-primary-container flex items-center justify-center rounded-full mb-6">
        <span
          className="material-symbols-outlined text-tertiary-fixed text-5xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          check_circle
        </span>
      </div>
      <h1 className="text-3xl font-black italic tracking-tighter text-primary mb-2">
        Booking Confirmed
      </h1>
      <p className="text-on-surface-variant font-medium mb-8">
        Your court is ready for play.
      </p>
    </>
  );
}
