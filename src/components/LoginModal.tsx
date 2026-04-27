import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { jwtDecode } from 'jwt-decode';
import client from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import { Spinner } from './Spinner';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

interface JwtPayload {
  sub: string;
  role: string;
  tenant_id?: string;
}

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginModal({ open, onClose }: LoginModalProps) {
  const [serverError, setServerError] = useState('');
  const login = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: { email: '', password: '' },
  });

  if (!open) return null;

  const handleClose = () => {
    reset();
    setServerError('');
    onClose();
  };

  const onSubmit = async (values: LoginValues) => {
    setServerError('');
    try {
      const { data } = await client.post('/auth/login', values);
      const decoded = jwtDecode<JwtPayload>(data.token);
      login(data.token, {
        id: decoded.sub,
        role: decoded.role,
        tenantId: decoded.tenant_id,
      });
      reset();
      onClose();
    } catch {
      setServerError('Invalid email or password');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-on-surface">Sign In</h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-secondary hover:text-on-surface transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              aria-invalid={!!errors.email}
              className={`w-full px-4 py-3 rounded-xl border bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.email ? 'border-error' : 'border-outline-variant'
              }`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="text-error text-xs mt-1.5">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              aria-invalid={!!errors.password}
              className={`w-full px-4 py-3 rounded-xl border bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.password ? 'border-error' : 'border-outline-variant'
              }`}
              placeholder="Your password"
            />
            {errors.password && (
              <p className="text-error text-xs mt-1.5">{errors.password.message}</p>
            )}
          </div>

          {serverError && (
            <p className="text-error text-sm font-medium">{serverError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {isSubmitting && <Spinner />}
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
