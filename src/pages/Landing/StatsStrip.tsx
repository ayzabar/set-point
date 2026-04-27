import { useEffect, useRef, useState } from 'react';
import { useFeaturedClubs } from '../../api/hooks';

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
 * Stats strip — derives real numbers from the tenant list returned by the
 * `/tenants` endpoint. Previously this section showed hardcoded marketing
 * figures (50K active players, 500 courts, 4.9 ★) that misrepresented the
 * platform's actual scale; now every number reflects live data.
 */
export function StatsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  // Pull a wide-enough slice to count cities accurately.
  const { data: clubs } = useFeaturedClubs(1000);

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

  const totalClubs = clubs?.length ?? 0;
  const cityCount = clubs ? new Set(clubs.map((c) => c.city)).size : 0;
  const avgRating = clubs && clubs.length > 0
    ? Math.round((clubs.reduce((acc, c) => acc + c.rating, 0) / clubs.length) * 10)
    : 0;

  const clubCount = useCountUp(totalClubs, 1400, started);
  const citiesAnim = useCountUp(cityCount, 1200, started);
  const ratingAnim = useCountUp(avgRating, 1600, started);

  const stats = [
    { val: totalClubs > 0 ? `${clubCount}+` : '—', label: 'Clubs Listed' },
    { val: cityCount > 0 ? String(citiesAnim) : '—', label: 'Cities Covered' },
    { val: avgRating > 0 ? `${(ratingAnim / 10).toFixed(1)}★` : '—', label: 'Average Rating' },
  ];

  return (
    <section ref={ref} className="bg-primary py-12 px-8">
      <div className="max-w-4xl mx-auto flex justify-around flex-wrap gap-8">
        {stats.map(({ val, label }, i) => (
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
