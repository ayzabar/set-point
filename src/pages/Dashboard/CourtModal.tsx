import { useState, useEffect } from 'react';
import { useAddCourt, useUpdateCourt } from '../../api/hooks';
import { Spinner } from '../../components/Spinner';
import type { Court } from '../../types';

interface CourtModalProps {
  open: boolean;
  onClose: () => void;
  court: Court | null; // null = add mode, object = edit mode
}

const SURFACE_OPTIONS: Court['surfaceType'][] = ['CLAY', 'HARD', 'GRASS', 'SYNTHETIC'];

const surfaceColors: Record<Court['surfaceType'], { active: string; inactive: string }> = {
  CLAY:      { active: 'bg-amber-600 text-white border-transparent',      inactive: 'bg-amber-50 text-amber-800 border-amber-200' },
  HARD:      { active: 'bg-sky-600 text-white border-transparent',        inactive: 'bg-sky-50 text-sky-800 border-sky-200' },
  GRASS:     { active: 'bg-emerald-600 text-white border-transparent',    inactive: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  SYNTHETIC: { active: 'bg-violet-600 text-white border-transparent',     inactive: 'bg-violet-50 text-violet-800 border-violet-200' },
};

export function CourtModal({ open, onClose, court }: CourtModalProps) {
  const isEdit = court !== null;

  const addMutation = useAddCourt();
  const updateMutation = useUpdateCourt();
  const mutation = isEdit ? updateMutation : addMutation;

  const [name, setName] = useState('');
  const [surfaceType, setSurfaceType] = useState<Court['surfaceType']>('CLAY');
  const [isIndoor, setIsIndoor] = useState(false);
  const [baseHourlyPrice, setBaseHourlyPrice] = useState(200);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Sync form state when editing
  useEffect(() => {
    if (court) {
      setName(court.name);
      setSurfaceType(court.surfaceType);
      setIsIndoor(court.isIndoor);
      setBaseHourlyPrice(court.baseHourlyPrice);
    } else {
      setName('');
      setSurfaceType('CLAY');
      setIsIndoor(false);
      setBaseHourlyPrice(200);
    }
    setError('');
    setSuccess(false);
  }, [court, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!name.trim()) {
      setError('Court name is required.');
      return;
    }
    if (baseHourlyPrice < 100) {
      setError('Base price must be at least 100 ₺.');
      return;
    }

    const payload = { name: name.trim(), surfaceType, isIndoor, baseHourlyPrice };

    const callbacks = {
      onSuccess: () => {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onClose();
        }, 1200);
      },
      onError: () => {
        setError(`Failed to ${isEdit ? 'update' : 'add'} court. Please try again.`);
      },
    };

    if (isEdit) {
      updateMutation.mutate({ id: court!.id, ...payload }, callbacks);
    } else {
      addMutation.mutate(payload, callbacks);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-on-surface">
            {isEdit ? 'Edit Court' : 'Add New Court'}
          </h2>
          <button
            onClick={onClose}
            className="text-secondary hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Court Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Clay Court A"
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Surface Type — color-coded toggle group */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-3">
              Surface Type
            </label>
            <div className="flex flex-wrap gap-2">
              {SURFACE_OPTIONS.map((s) => {
                const colors = surfaceColors[s];
                const active = surfaceType === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSurfaceType(s)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                      active ? colors.active : colors.inactive
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Environment — radio group */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-3">
              Environment
            </label>
            <div className="flex gap-4">
              <label
                className={`flex items-center gap-3 px-5 py-3 rounded-xl border cursor-pointer transition-all ${
                  !isIndoor
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-outline-variant bg-surface-container-lowest text-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="environment"
                  checked={!isIndoor}
                  onChange={() => setIsIndoor(false)}
                  className="accent-primary"
                />
                <span className="material-symbols-outlined text-lg">wb_sunny</span>
                <span className="text-sm font-bold">Outdoor</span>
              </label>
              <label
                className={`flex items-center gap-3 px-5 py-3 rounded-xl border cursor-pointer transition-all ${
                  isIndoor
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-outline-variant bg-surface-container-lowest text-secondary'
                }`}
              >
                <input
                  type="radio"
                  name="environment"
                  checked={isIndoor}
                  onChange={() => setIsIndoor(true)}
                  className="accent-primary"
                />
                <span className="material-symbols-outlined text-lg">roofing</span>
                <span className="text-sm font-bold">Indoor</span>
              </label>
            </div>
          </div>

          {/* Base Hourly Price */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Base Hourly Price (₺)
            </label>
            <input
              type="number"
              min={100}
              step={10}
              value={baseHourlyPrice}
              onChange={(e) => setBaseHourlyPrice(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-[10px] text-secondary mt-1">Minimum: 100 ₺</p>
          </div>

          {/* Feedback */}
          {error && (
            <p className="text-error text-sm font-medium">{error}</p>
          )}
          {success && (
            <p className="text-primary text-sm font-medium">
              Court {isEdit ? 'updated' : 'added'} successfully!
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {mutation.isPending && <Spinner />}
            {mutation.isPending
              ? (isEdit ? 'Updating...' : 'Adding...')
              : (isEdit ? 'Update Court' : 'Add Court')}
          </button>
        </form>
      </div>
    </div>
  );
}
