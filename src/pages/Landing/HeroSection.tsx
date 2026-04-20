import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const TURKISH_CITIES = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya',
  'Ankara', 'Antalya', 'Ardahan', 'Artvin', 'Aydın', 'Balıkesir',
  'Bartın', 'Batman', 'Bayburt', 'Bilecik', 'Bingöl', 'Bitlis',
  'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan',
  'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane',
  'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul', 'İzmir',
  'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu',
  'Kayseri', 'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kilis',
  'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin',
  'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye',
  'Rize', 'Sakarya', 'Samsun', 'Şanlıurfa', 'Siirt', 'Sinop',
  'Sivas', 'Şırnak', 'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli',
  'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
];

export function HeroSection() {
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });
  const navigate = useNavigate();

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
  }, []);

  useEffect(() => {
    if (!toast.visible) return;
    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast.visible]);

  // Filter cities based on input
  const filtered = city.trim()
    ? TURKISH_CITIES.filter((c) =>
        c.toLowerCase().startsWith(city.trim().toLowerCase()),
      )
    : TURKISH_CITIES;

  // Reset highlight when filtered list changes
  useEffect(() => {
    setHighlightIdx(-1);
  }, [city]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectCity = (c: string) => {
    setCity(c);
    setDropdownOpen(false);
    setHighlightIdx(-1);
  };

  const handleCityKeyDown = (e: React.KeyboardEvent) => {
    if (!dropdownOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) =>
        prev < filtered.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) =>
        prev > 0 ? prev - 1 : filtered.length - 1,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIdx >= 0 && highlightIdx < filtered.length) {
        selectCity(filtered[highlightIdx]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  // Today's date as min for date picker
  const today = new Date().toISOString().split('T')[0];

  const handleSearch = () => {
    const trimmedCity = city.trim();
    const trimmedDate = date.trim();

    if (!trimmedCity && !trimmedDate) {
      showToast('Please enter a city and select a date.');
      return;
    }
    if (!trimmedCity) {
      showToast('Please enter a city or district.');
      return;
    }
    if (!trimmedDate) {
      showToast('Please select a date.');
      return;
    }

    const params = new URLSearchParams();
    params.set('city', trimmedCity);
    params.set('date', trimmedDate);
    navigate(`/search?${params.toString()}`);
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
        {(() => {
          const words1 = 'Your Next Match.'.split(' ');
          const words2 = 'Booked in Seconds.'.split(' ');
          return (
            <>
              <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-2"
                  style={{ perspective: '600px' }}>
                {words1.map((w, i) => (
                  <span key={i} className="sp-word"
                    style={{ animationDelay: `${0.4 + i * 0.12}s`, marginRight: i < words1.length - 1 ? '0.25em' : 0 }}>
                    {w}
                  </span>
                ))}
              </h1>
              <h1 className="text-5xl md:text-8xl font-black text-tertiary-fixed tracking-tighter leading-[0.9] mb-10 text-glow"
                  style={{ perspective: '600px' }}>
                {words2.map((w, i) => (
                  <span key={i} className="sp-word"
                    style={{ animationDelay: `${0.7 + i * 0.12}s`, marginRight: i < words2.length - 1 ? '0.25em' : 0 }}>
                    {w}
                  </span>
                ))}
              </h1>
            </>
          );
        })()}

        <div className="w-full max-w-4xl mx-auto glass-panel p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2 sp-search-enter">
          {/* ── City Autocomplete ─────────────────────── */}
          <div className="flex-1 relative" ref={dropdownRef}>
            <div className="flex items-center px-4 py-3 gap-3 bg-surface-container-lowest rounded-xl">
              <span className="material-symbols-outlined text-outline">
                location_on
              </span>
              <input
                ref={inputRef}
                className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline outline-none"
                placeholder="City or District"
                type="text"
                autoComplete="off"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setDropdownOpen(true);
                }}
                onFocus={() => setDropdownOpen(true)}
                onKeyDown={handleCityKeyDown}
              />
              {city && (
                <button
                  type="button"
                  onClick={() => {
                    setCity('');
                    inputRef.current?.focus();
                  }}
                  className="text-outline hover:text-on-surface transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>

            {dropdownOpen && filtered.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-2xl border border-outline-variant/30 max-h-56 overflow-y-auto z-50 no-scrollbar">
                {filtered.map((c, idx) => (
                  <button
                    key={c}
                    type="button"
                    className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-3 ${
                      idx === highlightIdx
                        ? 'bg-primary/10 text-primary'
                        : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => selectCity(c)}
                  >
                    <span className="material-symbols-outlined text-[16px] text-outline">
                      location_city
                    </span>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Date Picker ───────────────────────────── */}
          <div className="flex-1 flex items-center px-4 py-3 gap-3 bg-surface-container-lowest rounded-xl">
            <span className="material-symbols-outlined text-outline">
              calendar_month
            </span>
            <input
              className="w-full bg-transparent border-none focus:ring-0 text-on-surface font-medium placeholder:text-outline outline-none cursor-pointer"
              placeholder="Select Date"
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          {/* ── Search Button ─────────────────────────── */}
          <button
            onClick={handleSearch}
            className="bg-tertiary-fixed text-on-tertiary-fixed font-black px-10 py-4 rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">search</span>
            Find Courts
          </button>
        </div>
      </div>

      {/* Toast notification */}
      <div
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 bg-error text-on-error px-6 py-4 rounded-2xl shadow-2xl font-bold text-sm transition-all duration-300 ${
          toast.visible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-lg">error</span>
        {toast.message}
      </div>
    </section>
  );
}
