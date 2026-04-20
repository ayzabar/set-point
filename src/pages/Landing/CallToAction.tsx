
import { useReveal } from '../../hooks/useReveal';

export function CallToAction() {
  const { ref, visible } = useReveal();

  return (
    <section className="py-24 bg-primary text-white text-center relative overflow-hidden">
      {/* Pulse rings */}
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="sp-pulse-ring"
          style={{ top: '50%', left: '50%', marginTop: '-150px', marginLeft: '-150px', animationDelay: `${i * 1.15}s` }}
        />
      ))}

      <div ref={ref} className="max-w-3xl mx-auto px-8 relative z-10">
        <h2 className={`text-5xl font-black tracking-tighter mb-6 sp-reveal ${visible ? 'visible' : ''}`}>
          Ready to hit the baseline?
        </h2>
        <p className={`text-xl text-primary-fixed-dim mb-10 sp-reveal ${visible ? 'visible' : ''}`}
           style={{ transitionDelay: '0.1s' }}>
          Join 50,000+ players who find their perfect court with SetPoint every day.
        </p>
        <div className={`flex flex-col sm:flex-row gap-4 justify-center sp-reveal ${visible ? 'visible' : ''}`}
             style={{ transitionDelay: '0.2s' }}>
          <button className="bg-tertiary-fixed text-on-tertiary-fixed px-10 py-5 rounded-xl font-black text-lg hover:brightness-110 transition-all">
            Start Booking Now
          </button>
          <button className="border-2 border-primary-fixed-dim/50 text-white px-10 py-5 rounded-xl font-black text-lg hover:bg-white/10 transition-all">
            List Your Club
          </button>
        </div>
      </div>
    </section>
  );
}
