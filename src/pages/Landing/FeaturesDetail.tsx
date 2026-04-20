import { useState, useEffect } from 'react';
import { useReveal } from '../../hooks/useReveal';

export function FeaturesDetail() {
  const { ref: listRef, visible: listVisible } = useReveal();

  const [activeSlot, setActiveSlot] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActiveSlot(p => (p + 1) % 3), 1800);
    return () => clearInterval(id);
  }, []);

  const features = [
    { icon: 'bolt', label: 'Instant Confirmation' },
    { icon: 'lock', label: 'Secure Tonal Payments' },
    { icon: 'groups', label: 'Find Hitting Partners' },
  ];

  const slots = [
    { time: '09:00', title: 'Court 01 - Tournament Practice', sub: 'R. Nadal vs C. Alcaraz' },
    { time: '10:30', title: 'Court 01 - Available', sub: '' },
    { time: '11:00', title: 'Court 02 - Junior Clinic', sub: 'Coach Williams' },
  ];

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

            <ul ref={listRef} className="space-y-4">
              {features.map((feat, i) => (
                <li
                  key={feat.icon}
                  className={`flex items-center gap-4 sp-feature-item sp-reveal ${listVisible ? 'visible' : ''}`}
                  style={{ transitionDelay: `${i * 0.12}s` }}
                >
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-tertiary-fixed sp-feat-icon">
                    <span className="material-symbols-outlined">{feat.icon}</span>
                  </div>
                  <span className="font-bold text-lg">
                    {feat.label}
                  </span>
                </li>
              ))}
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
                {slots.map((slot, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-xl transition-all duration-[400ms]"
                    style={i === activeSlot ? {
                      background: 'var(--color-primary)',
                      color: 'white',
                      transform: 'scale(1.02)',
                      boxShadow: '0 4px 20px rgba(0,66,40,0.25)',
                    } : {
                      background: 'var(--color-surface-container)',
                      opacity: 0.6,
                    }}
                  >
                    <span className="font-black">{slot.time}</span>
                    <div className="h-8 w-[2px] bg-tertiary-fixed" />
                    <div>
                      <p className="font-bold text-sm">{slot.title}</p>
                      {slot.sub && (
                        <p className="text-[10px] uppercase opacity-70">{slot.sub}</p>
                      )}
                    </div>
                    {i === activeSlot && (
                      <div
                        className="ml-auto w-2 h-2 rounded-full bg-tertiary-fixed shrink-0"
                        style={{ boxShadow: '0 0 8px var(--color-tertiary-fixed)' }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
