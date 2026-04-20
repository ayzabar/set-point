import { useEffect, useRef, useState } from 'react';

function useCountUp(target: number, duration = 1800, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);
  return val;
}

export function StatsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const players = useCountUp(50000, 1800, started);
  const courts  = useCountUp(500,   1400, started);
  const rating  = useCountUp(49,    1600, started);

  const stats = [
    { val: players >= 1000 ? `${Math.floor(players / 1000)}K+` : String(players), label: 'Active Players' },
    { val: courts + '+', label: 'Courts Listed' },
    { val: (rating / 10).toFixed(1) + '★', label: 'Average Rating' },
  ];

  return (
    <section ref={ref} className="bg-primary py-12 px-8">
      <div className="max-w-4xl mx-auto flex justify-around flex-wrap gap-8">
        {stats.map(({ val, label }, i) => (
          <div
            key={i}
            className={`sp-reveal${started ? ' visible' : ''} text-center`}
            style={{ transitionDelay: `${i * 0.12}s` }}
          >
            <div className="text-[3.5rem] font-black text-tertiary-fixed tracking-tighter leading-none">
              {val}
            </div>
            <div className="text-white/60 font-medium text-sm mt-1 uppercase tracking-widest">
              {label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
