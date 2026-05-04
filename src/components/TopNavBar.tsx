import { lazy, Suspense, useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

// Lazy — keeps `react-hook-form` + `zod` (~50 kB combined) out of the
// initial bundle. Modals only mount after the user clicks Login/Sign Up.
const LoginModal = lazy(() =>
  import('./LoginModal').then((m) => ({ default: m.LoginModal })),
);
const SignupModal = lazy(() =>
  import('./SignupModal').then((m) => ({ default: m.SignupModal })),
);

interface TopNavBarProps {
  variant?: 'default' | 'checkout';
}

export function TopNavBar({ variant = 'default' }: TopNavBarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuthStore();

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Close the mobile drawer whenever the route changes — prevents the menu
  // from hanging open after a click-through navigation.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const scrollToHowItWorks = () => {
    const section = document.getElementById('how-it-works');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  if (variant === 'checkout') {
    return (
      <header className="fixed top-0 w-full z-50 bg-surface flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-primary"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <span className="font-medium text-sm">
              Back to Court Selection
            </span>
          </button>
          <Link to="/" className="text-xl font-black italic text-primary font-body tracking-tight hover:opacity-80 transition-opacity">
            SetPoint
          </Link>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <span className="material-symbols-outlined text-outline">lock</span>
          <span className="text-xs font-bold uppercase tracking-widest text-secondary">
            Secure Encryption Active
          </span>
        </div>
      </header>
    );
  }

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 backdrop-blur-xl flex justify-between items-center px-4 sm:px-8 h-20 font-body tracking-tight sp-nav-enter transition-all duration-300 ${
        scrolled ? 'bg-slate-50/90 border-b border-slate-200/20' : 'bg-slate-50/70'
      }`}>
        <Link to="/" className="text-2xl font-black tracking-tighter text-emerald-900 hover:opacity-80 transition-opacity">
          SetPoint
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/search"
            className="text-emerald-900 font-bold border-b-2 border-emerald-900 pb-1"
          >
            Find Courts
          </Link>
          <button
            onClick={scrollToHowItWorks}
            className="text-slate-600 font-medium hover:text-emerald-900 transition-colors cursor-pointer"
          >
            How it Works
          </button>
        </div>

        {/* Desktop auth controls */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium text-emerald-900 hover:opacity-80 transition-opacity"
              >
                <span className="material-symbols-outlined text-lg">person</span>
                {user.role === 'TENANT' ? 'Club Owner' : 'My Profile'}
              </Link>
              <button
                onClick={logout}
                className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-all"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setLoginOpen(true)}
                className="text-slate-600 font-medium px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-all"
              >
                Login
              </button>
              <button
                onClick={() => setSignupOpen(true)}
                className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold active:opacity-80 transition-transform"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className="md:hidden text-emerald-900 p-2 rounded-lg hover:bg-slate-200/50 transition-all"
        >
          <span className="material-symbols-outlined text-3xl">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
          />
          <div
            id="mobile-menu"
            className="md:hidden fixed top-20 inset-x-0 z-50 bg-slate-50 border-b border-slate-200/40 shadow-lg flex flex-col gap-1 px-4 py-4"
          >
            <Link
              to="/search"
              className="text-emerald-900 font-bold px-4 py-3 rounded-lg hover:bg-slate-200/50"
            >
              Find Courts
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                scrollToHowItWorks();
              }}
              className="text-left text-slate-700 font-medium px-4 py-3 rounded-lg hover:bg-slate-200/50"
            >
              How it Works
            </button>

            <div className="border-t border-slate-200/60 mt-2 pt-2 flex flex-col gap-1">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-emerald-900 font-medium px-4 py-3 rounded-lg hover:bg-slate-200/50"
                  >
                    <span className="material-symbols-outlined text-lg">person</span>
                    {user.role === 'TENANT' ? 'Club Owner' : 'My Profile'}
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="text-left text-slate-700 font-medium px-4 py-3 rounded-lg hover:bg-slate-200/50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLoginOpen(true);
                    }}
                    className="text-left text-slate-700 font-medium px-4 py-3 rounded-lg hover:bg-slate-200/50"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setSignupOpen(true);
                    }}
                    className="bg-primary text-on-primary mx-4 mt-1 mb-2 py-3 rounded-lg font-bold text-center active:opacity-80 transition-transform"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/*
        `null` fallback is intentional: the modals only render once
        `loginOpen`/`signupOpen` is true, so by the time the chunk is needed
        the user has already clicked. Brief flicker (if any) is preferable
        to a permanent loading shell.
      */}
      <Suspense fallback={null}>
        {loginOpen && (
          <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
        )}
        {signupOpen && (
          <SignupModal
            open={signupOpen}
            onClose={() => setSignupOpen(false)}
            onSwitchToLogin={() => {
              setSignupOpen(false);
              setLoginOpen(true);
            }}
          />
        )}
      </Suspense>
    </>
  );
}
