export function BillingAddress() {
  return (
    <section className="space-y-4">
      <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
        02. Billing Address
      </h2>

      <div className="bg-surface-container-low p-8 rounded-xl space-y-6">
        {/* Street Address */}
        <div className="space-y-1">
          <label className="text-xs font-bold uppercase tracking-widest text-secondary">
            Street Address
          </label>
          <input
            className="w-full bg-transparent border-0 border-b-2 border-outline-variant/15 focus:border-tertiary-fixed focus:ring-0 px-0 py-2 font-medium placeholder:text-outline-variant"
            placeholder="123 Baseline Avenue"
            type="text"
          />
        </div>

        {/* City & Postal Code */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary">
              City
            </label>
            <input
              className="w-full bg-transparent border-0 border-b-2 border-outline-variant/15 focus:border-tertiary-fixed focus:ring-0 px-0 py-2 font-medium placeholder:text-outline-variant"
              placeholder="Istanbul"
              type="text"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-secondary">
              Postal Code
            </label>
            <input
              className="w-full bg-transparent border-0 border-b-2 border-outline-variant/15 focus:border-tertiary-fixed focus:ring-0 px-0 py-2 font-medium placeholder:text-outline-variant"
              placeholder="34000"
              type="text"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
