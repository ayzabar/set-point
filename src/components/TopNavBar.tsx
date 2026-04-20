import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LoginModal } from './LoginModal';
import { SignupModal } from './SignupModal';
import { useAuthStore } from '../store/useAuthStore';

interface TopNavBarProps {
  variant?: 'default' | 'checkout';
}

export function TopNavBar({ variant = 'default' }: TopNavBarProps) {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const { user, logout } = useAuthStore();

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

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
      <nav className={`fixed top-0 w-full z-50 backdrop-blur-xl flex justify-between items-center px-8 h-20 font-body tracking-tight sp-nav-enter transition-all duration-300 ${
        scrolled ? 'bg-slate-50/90 border-b border-slate-200/20' : 'bg-slate-50/70'
      }`}>
        <Link to="/" className="text-2xl font-black tracking-tighter text-emerald-900 hover:opacity-80 transition-opacity">
          SetPoint
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a
            className="text-emerald-900 font-bold border-b-2 border-emerald-900 pb-1"
            href="#"
          >
            Find Courts
          </a>
          <a
            className="text-slate-600 font-medium hover:text-emerald-900 transition-colors cursor-pointer"
            onClick={() => {
              const section = document.getElementById('how-it-works');
              if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            How it Works
          </a>
        </div>

        <div className="flex items-center gap-4">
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
      </nav>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <SignupModal
        open={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSwitchToLogin={() => {
          setSignupOpen(false);
          setLoginOpen(true);
        }}
      />
    </>
  );
}
