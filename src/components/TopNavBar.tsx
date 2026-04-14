import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginModal } from './LoginModal';
import { useAuthStore } from '../store/useAuthStore';

interface TopNavBarProps {
  variant?: 'default' | 'checkout';
}

export function TopNavBar({ variant = 'default' }: TopNavBarProps) {
  const navigate = useNavigate();
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, logout } = useAuthStore();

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
          <div className="text-xl font-black italic text-primary font-body tracking-tight">
            SetPoint
          </div>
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
      <nav className="fixed top-0 w-full z-50 bg-slate-50/80 backdrop-blur-xl flex justify-between items-center px-8 h-20 max-w-full mx-auto font-body tracking-tight">
        <div className="text-2xl font-black tracking-tighter text-emerald-900">
          SetPoint
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a
            className="text-emerald-900 font-bold border-b-2 border-emerald-900 pb-1"
            href="#"
          >
            Find Courts
          </a>
          <a
            className="text-slate-600 font-medium hover:text-emerald-900 transition-colors"
            href="#"
          >
            How it Works
          </a>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm font-medium text-emerald-900">
                {user.role === 'TENANT' ? 'Club Owner' : 'User'}
              </span>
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
              <button className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold active:opacity-80 transition-transform">
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
