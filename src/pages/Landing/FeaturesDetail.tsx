export function FeaturesDetail() {
  return (
    <section id="how-it-works" className="py-24 bg-surface-container-low overflow-hidden relative">
      {/* Geometric SVG pattern */}
      <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 pointer-events-none">
        <svg className="h-full w-full" viewBox="0 0 100 100">
          <line
            stroke="currentColor"
            strokeWidth="0.5"
            x1="0"
            x2="100"
            y1="10"
            y2="10"
          />
          <line
            stroke="currentColor"
            strokeWidth="0.5"
            x1="0"
            x2="100"
            y1="90"
            y2="90"
          />
          <line
            stroke="currentColor"
            strokeWidth="0.5"
            x1="50"
            x2="50"
            y1="10"
            y2="90"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Left: text & features list */}
          <div className="space-y-8">
            <h2 className="text-5xl font-black tracking-tighter leading-tight">
              Elite Management for High-Performance Clubs
            </h2>
            <p className="text-lg text-secondary leading-relaxed">
              We provide the technical precision required for modern court
              logistics. Experience seamless scheduling that moves as fast as
              your game.
            </p>

            <ul className="space-y-4">
              <li className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-tertiary-fixed group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">bolt</span>
                </div>
                <span className="font-bold text-lg">
                  Instant Confirmation
                </span>
              </li>
              <li className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-tertiary-fixed group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">lock</span>
                </div>
                <span className="font-bold text-lg">
                  Secure Tonal Payments
                </span>
              </li>
              <li className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-tertiary-fixed group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">groups</span>
                </div>
                <span className="font-bold text-lg">
                  Find Hitting Partners
                </span>
              </li>
            </ul>
          </div>

          {/* Right: Mock App UI */}
          <div className="bg-surface-container-lowest p-8 rounded-[2.5rem] shadow-2xl relative">
            <div className="absolute -top-4 -left-4 bg-tertiary-fixed text-on-tertiary-fixed px-6 py-2 rounded-full font-black text-sm tracking-widest uppercase">
              Admin View
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-surface-container pb-4">
                <span className="font-black text-2xl">Court Schedule</span>
                <span className="text-primary font-bold">Oct 14, 2024</span>
              </div>

              <div className="space-y-3">
                {/* Booked slot */}
                <div className="flex items-center gap-4 bg-primary text-white p-4 rounded-xl">
                  <span className="font-black">09:00</span>
                  <div className="h-8 w-[2px] bg-tertiary-fixed" />
                  <div>
                    <p className="font-bold text-sm">
                      Court 01 - Tournament Practice
                    </p>
                    <p className="text-[10px] uppercase opacity-70">
                      R. Nadal vs C. Alcaraz
                    </p>
                  </div>
                </div>

                {/* Available slot */}
                <div className="flex items-center gap-4 bg-surface-container text-on-surface-variant p-4 rounded-xl opacity-60">
                  <span className="font-black">10:30</span>
                  <div className="h-8 w-[2px] bg-outline" />
                  <p className="font-bold text-sm">Court 01 - Available</p>
                </div>

                {/* Clinic slot */}
                <div className="flex items-center gap-4 bg-primary-container text-white p-4 rounded-xl">
                  <span className="font-black">11:00</span>
                  <div className="h-8 w-[2px] bg-tertiary-fixed" />
                  <div>
                    <p className="font-bold text-sm">
                      Court 02 - Junior Clinic
                    </p>
                    <p className="text-[10px] uppercase opacity-70">
                      Coach Williams
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
