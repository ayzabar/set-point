import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function HeroSection() {
  const [city, setCity] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    const trimmed = city.trim();
    if (trimmed) {
      navigate(`/search?city=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <section className="relative h-[870px] min-h-[600px] flex items-center justify-center overflow-hidden bg-slate-950">
      <div className="absolute inset-0 z-0">
        <img
          alt="Professional Tennis Court"
          className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBhU4RhWVIbWOsw-Y16HQ7cDXNdG-uiJmVNzBlqJj6NPY1n61J6OLMiuVcCRtY1AJY2Mxmr5mYc-n2GRB-PMQIEUzOjJXL1RFhCt4JBSkCF_GYCLhmezkJISOB-tS2P9tCaGy8FTZ-fNu85JU68EeEFYl8E41TXj6ZGypOvzfrNsEPiA-VnyOnrS-It29agNG4taZA90IJQHTYlyz3XkIHp1JbS5MVJ--9q2H-YHZPcacvJaKRUhwM07cJn7lF9dog8Q2qbsiIkVG4i"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950" />
      </div>

      <div className="relative z-10 w-full max-w-5xl px-8 text-center">
        <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter mb-8 leading-[0.9] text-glow">
          Your Next Match.
          <br />
          <span className="text-tertiary-fixed">Booked in Seconds.</span>
        </h1>

        <div className="w-full max-w-4xl mx-auto glass-panel p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
          <div className="flex-1 flex items-center px-4 py-3 gap-3 bg-surface-container-lowest rounded-xl">
            <span className="material-symbols-outlined text-outline">
              location_on
            </span>
            <input
              className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline"
              placeholder="City or District"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="flex-1 flex items-center px-4 py-3 gap-3 bg-surface-container-lowest rounded-xl">
            <span className="material-symbols-outlined text-outline">
              calendar_month
            </span>
            <input
              className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline"
              placeholder="Select Date"
              type="text"
            />
          </div>

          <button
            onClick={handleSearch}
            className="bg-tertiary-fixed text-on-tertiary-fixed font-black px-10 py-4 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">search</span>
            Find Courts
          </button>
        </div>
      </div>
    </section>
  );
}
