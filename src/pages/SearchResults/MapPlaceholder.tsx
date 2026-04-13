export function MapPlaceholder() {
  return (
    <section className="flex-grow relative h-[400px] md:h-[calc(100vh-80px)] overflow-hidden">
      <div className="absolute inset-0 bg-surface-dim">
        <img
          className="w-full h-full object-cover grayscale opacity-60"
          alt="Map of Ankara"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCachoZ2fjysBkdBA-ZFnC9pKZ-pu6ko37UPBZ-npoS5EuneRDcKr_15p5zYW5YBcrvUYxy9uR5Ywhonw3omfBucD9SLzSgZ6RobgstbOQ4MXJSTgDg7JhDf_Z1Ft_NeUBsA5Xb0ykEtuLS5ryV4Y5ahrRsbNlxNRxHGIox_hUBZ-Ni3C9RlZnF7t3Q7AIg6Arw-H4cIssZPIhrCrAZQdLZntjKQSxJA8gKvTWVO_3vqHUg6vI1rJohVi1snk9cdjSgbuCBPV7-xpUj"
        />

        {/* Map Pin 1 - Ankara Tennis Club */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 group">
          <div className="bg-primary text-white p-2 rounded-full sunlight-shadow hover:bg-primary-container transition-all cursor-pointer relative">
            <span className="material-symbols-outlined block">
              sports_tennis
            </span>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max glass-panel px-3 py-2 rounded-lg sunlight-shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <p className="text-xs font-black text-primary">
                Ankara Tennis Club
              </p>
              <p className="text-[10px] text-secondary">350 ₺/hr</p>
            </div>
          </div>
        </div>

        {/* Map Pin 2 - Bilkent Sports (highlighted) */}
        <div className="absolute top-1/2 left-1/3 group">
          <div className="bg-tertiary-fixed text-on-tertiary-fixed p-3 rounded-full sunlight-shadow scale-110 border-2 border-primary transition-all cursor-pointer relative">
            <span className="material-symbols-outlined block">
              sports_tennis
            </span>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max bg-primary text-white px-4 py-2 rounded-lg sunlight-shadow">
              <p className="text-xs font-black">Bilkent Sports Intl.</p>
              <div className="flex items-center gap-1 mt-1">
                <span
                  className="material-symbols-outlined text-[10px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <span className="text-[10px]">9.4 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile toggle button */}
      <button className="md:hidden absolute bottom-8 left-1/2 -translate-x-1/2 bg-primary text-white flex items-center gap-2 px-6 py-3 rounded-full font-bold sunlight-shadow">
        <span className="material-symbols-outlined">list</span>
        Show List
      </button>
    </section>
  );
}
