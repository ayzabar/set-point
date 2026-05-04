import { useEffect, useRef, useState } from 'react';
import { usePlatformStats } from '../../api/hooks';

function useCountUp(target: number, duration = 1800, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started || target === 0) {
      setVal(target);
      return;
    }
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

/**
 * Stats strip — pulls aggregated platform numbers from the dedicated
 * `/platform/stats` endpoint (R-40). Previously this section fetched up to
 * 1000 full tenant rows just to derive three counts; the dedicated query
 * runs a single SQL aggregate, dropping payload size and DB load by orders
 * of magnitude as the platform grows.
 */
export function StatsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  const { data: stats } = usePlatformStats();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const totalClubs = stats?.total_clubs ?? 0;
  const cityCount = stats?.total_cities ?? 0;
  // Multiply by 10 to keep the count-up animation in integer space; we
  // divide back to one decimal place when rendering.
  const ratingScaled = stats ? Math.round(stats.avg_rating * 10) : 0;

  const clubCount = useCountUp(totalClubs, 1400, started);
  const citiesAnim = useCountUp(cityCount, 1200, started);
  const ratingAnim = useCountUp(ratingScaled, 1600, started);

  const items = [
    { val: totalClubs > 0 ? `${clubCount}+` : '—', label: 'Clubs Listed' },
    { val: cityCount > 0 ? String(citiesAnim) : '—', label: 'Cities Covered' },
    { val: ratingScaled > 0 ? `${(ratingAnim / 10).toFixed(1)}★` : '—', label: 'Average Rating' },
  ];

  return (
    <section ref={ref} className="bg-primary py-12 px-8">
      <div className="max-w-4xl mx-auto flex justify-around flex-wrap gap-8">
        {items.map(({ val, label }, i) => (
          <div
            key={label}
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
