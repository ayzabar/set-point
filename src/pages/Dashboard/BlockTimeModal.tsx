import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useTenantCourts, useBlockCourt } from '../../api/hooks';
import { Spinner } from '../../components/Spinner';

interface BlockTimeModalProps {
  open: boolean;
  onClose: () => void;
}

export function BlockTimeModal({ open, onClose }: BlockTimeModalProps) {
  const user = useAuthStore((s) => s.user);
  const tenantId = user?.tenantId ?? '';
  const { data: courts } = useTenantCourts(tenantId);
  const blockMutation = useBlockCourt();

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');

  const [courtId, setCourtId] = useState('');
  const [date, setDate] = useState(`${yyyy}-${mm}-${dd}`);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [reason, setReason] = useState<'Maintenance' | 'Tournament' | 'Lesson'>('Maintenance');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!courtId) {
      setError('Please select a court.');
      return;
    }

    blockMutation.mutate(
      { court_id: courtId, date, start_time: startTime, end_time: endTime },
      {
        onSuccess: () => {
          setSuccess(true);
          setTimeout(() => {
            setSuccess(false);
            onClose();
          }, 1500);
        },
        onError: () => {
          setError('Failed to block the time slot. Please try again.');
        },
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-on-surface">Block Time Slot</h2>
          <button
            onClick={onClose}
            className="text-secondary hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Court Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Court
            </label>
            <select
              value={courtId}
              onChange={(e) => setCourtId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select a court</option>
              {courts?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.surfaceType})
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
              Reason
            </label>
            <div className="flex gap-2">
              {(['Maintenance', 'Tournament', 'Lesson'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                    reason === r
                      ? 'bg-error/15 text-error border-error/30'
                      : 'bg-surface-container-lowest text-secondary border-outline-variant hover:bg-surface-bright'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Start / End Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-secondary mb-2">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface-container-lowest text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {error && (
            <p className="text-error text-sm font-medium">{error}</p>
          )}

          {success && (
            <p className="text-primary text-sm font-medium">Time slot blocked successfully!</p>
          )}

          <button
            type="submit"
            disabled={blockMutation.isPending}
            className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold text-sm tracking-tight hover:opacity-90 transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {blockMutation.isPending && <Spinner />}
            {blockMutation.isPending ? 'Blocking...' : 'Block Slot'}
          </button>
        </form>
      </div>
    </div>
  );
}
