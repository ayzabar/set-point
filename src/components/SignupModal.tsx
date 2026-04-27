import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSignup } from '../api/hooks';
import { Spinner } from './Spinner';

interface SignupModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  // Permissive phone — digits/spaces/dashes/parens/+ — matches the backend's loose validation.
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is too short')
    .regex(/^[+0-9 ()\-]+$/, 'Phone may only contain digits, spaces, +, -, ( and )'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignupValues = z.infer<typeof signupSchema>;

export function SignupModal({ open, onClose, onSwitchToLogin }: SignupModalProps) {
  const [serverError, setServerError] = useState('');
  const signup = useSignup();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onBlur',
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  if (!open) return null;

  const handleClose = () => {
    reset();
    setServerError('');
    onClose();
  };

  const onSubmit = (values: SignupValues) => {
    setServerError('');
    signup.mutate(values, {
      onSuccess: () => {
        reset();
        onClose();
        onSwitchToLogin();
      },
      onError: (err) => {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          'Something went wrong. Please try again.';
        setServerError(msg);
      },
    });
  };

  const isSubmitting = signup.isPending;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-on-surface">Create Account</h2>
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
          <Field
            id="signup-name"
            label="Full Name"
            placeholder="John Doe"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <Field
            id="signup-email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Field
            id="signup-phone"
            type="tel"
            label="Phone Number"
            placeholder="+90 555 123 4567"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Field
            id="signup-password"
            type="password"
            label="Password"
            placeholder="Min. 6 characters"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {serverError && (
            <p className="text-error text-sm font-medium">{serverError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {isSubmitting && <Spinner />}
            {isSubmitting ? 'Creating account...' : 'Sign Up'}
          </button>

          <p className="text-center text-xs text-secondary">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                reset();
                onClose();
                onSwitchToLogin();
              }}
              className="text-primary font-bold hover:underline"
            >
              Sign In
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

/* ── Reusable input with inline error ──────────────────────── */

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

const Field = (
  { id, label, error, ...rest }: FieldProps,
) => (
  <div>
    <label
      htmlFor={id}
      className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2"
    >
      {label}
    </label>
    <input
      id={id}
      aria-invalid={!!error}
      className={`w-full px-4 py-3 rounded-xl border bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
        error ? 'border-error' : 'border-outline-variant'
      }`}
      {...rest}
    />
    {error && <p className="text-error text-xs mt-1.5">{error}</p>}
  </div>
);
