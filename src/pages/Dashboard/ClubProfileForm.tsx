import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/useAuthStore';
import { useTenantInfo, useUpdateTenantProfile } from '../../api/hooks';
import { Spinner } from '../../components/Spinner';

/** Zod schema mirrors the backend's validation (see tenant_handler.go). */
const profileSchema = z.object({
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be 2000 characters or fewer'),
  phone: z
    .string()
    .trim()
    .max(32, 'Phone is too long')
    .refine(
      (v) => v === '' || /^[+0-9 ()\-]+$/.test(v),
      'Phone may only contain digits, spaces, +, -, ( and )',
    ),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function ClubProfileForm() {
  const tenantId = useAuthStore((s) => s.user?.tenantId) ?? '';
  const { data: tenant, isLoading } = useTenantInfo(tenantId);
  const updateProfile = useUpdateTenantProfile();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onBlur',
    defaultValues: { description: '', phone: '' },
  });

  // Hydrate the form once the tenant query lands.
  useEffect(() => {
    if (!tenant) return;
    reset({
      description: tenant.description ?? '',
      phone: tenant.phone ?? '',
    });
  }, [tenant, reset]);

  const description = watch('description') ?? '';

  const onSubmit = (values: ProfileValues) => {
    updateProfile.mutate(values, {
      onSuccess: () => {
        reset(values); // mark as pristine
        setSavedAt(Date.now());
      },
    });
  };

  // Hide the "Saved" pill after a short window so it doesn't linger forever.
  useEffect(() => {
    if (!savedAt) return;
    const t = setTimeout(() => setSavedAt(null), 3000);
    return () => clearTimeout(t);
  }, [savedAt]);

  const submitting = updateProfile.isPending;
  const serverError = updateProfile.isError
    ? (updateProfile.error as { response?: { data?: { error?: string } } })?.response?.data
        ?.error || 'Could not save changes. Please try again.'
    : null;

  return (
    <section className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/10 p-8 max-w-3xl">
      <header className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-on-surface">Club Profile</h2>
          <p className="text-sm text-secondary mt-1">
            Shown on your public club page under <span className="font-medium">About this club</span>.
          </p>
        </div>
        {savedAt && (
          <span
            role="status"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full"
          >
            <span className="material-symbols-outlined text-base">check_circle</span>
            Saved
          </span>
        )}
      </header>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-32 rounded-xl bg-surface-container animate-pulse" />
          <div className="h-12 rounded-xl bg-surface-container animate-pulse" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label
                htmlFor="club-description"
                className="block text-xs font-bold uppercase tracking-widest text-secondary"
              >
                Description
              </label>
              <span className="text-[11px] text-secondary tabular-nums">
                {description.length}/2000
              </span>
            </div>
            <textarea
              id="club-description"
              rows={6}
              {...register('description')}
              aria-invalid={!!errors.description}
              placeholder="Tell players what makes your club special — surface quality, coaches, facilities, opening notes…"
              className={`w-full px-4 py-3 rounded-xl border bg-surface text-on-surface text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary resize-y ${
                errors.description ? 'border-error' : 'border-outline-variant'
              }`}
            />
            {errors.description && (
              <p className="text-error text-xs mt-1.5">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="club-phone"
              className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2"
            >
              Public Contact Phone
            </label>
            <input
              id="club-phone"
              type="tel"
              autoComplete="off"
              {...register('phone')}
              aria-invalid={!!errors.phone}
              placeholder="+90 555 123 4567"
              className={`w-full px-4 py-3 rounded-xl border bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.phone ? 'border-error' : 'border-outline-variant'
              }`}
            />
            {errors.phone && (
              <p className="text-error text-xs mt-1.5">{errors.phone.message}</p>
            )}
          </div>

          {serverError && (
            <p className="text-error text-sm font-medium">{serverError}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/10">
            <button
              type="button"
              onClick={() =>
                reset({
                  description: tenant?.description ?? '',
                  phone: tenant?.phone ?? '',
                })
              }
              disabled={!isDirty || submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-secondary hover:text-on-surface transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={!isDirty || submitting}
              className="bg-primary text-on-primary px-6 py-2.5 rounded-xl text-sm font-bold tracking-tight hover:opacity-90 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {submitting && <Spinner />}
              {submitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
