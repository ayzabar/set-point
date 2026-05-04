import { useEffect, useMemo, useState } from 'react';
import { useTenantBookings } from '../../api/hooks';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = ['', 'CONFIRMED', 'CANCELLED', 'MAINTENANCE'] as const;

type StatusFilter = (typeof STATUS_OPTIONS)[number];

const statusStyles: Record<string, string> = {
  CONFIRMED:   'bg-primary-container/30 text-primary',
  PENDING:     'bg-tertiary-fixed/30 text-on-tertiary-fixed',
  MAINTENANCE: 'bg-error-container/30 text-error',
  CANCELLED:   'bg-slate-200 text-slate-600',
  AVAILABLE:   'bg-slate-100 text-slate-500',
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPrice(value: number): string {
  return `₺${value.toFixed(2)}`;
}

/**
 * Tabular view of all tenant bookings with server-driven pagination.
 * Sits on the Overview page underneath the calendar — the calendar is the
 * "today at a glance" view, this is the "browse the whole history" view.
 */
export function BookingsTable() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');
  const [page, setPage] = useState(1);

  // Reset to page 1 when the status filter changes — otherwise we could
  // land on a page that no longer exists for the new filter.
  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const { data, isLoading, isFetching } = useTenantBookings(
    statusFilter || undefined,
    page,
    PAGE_SIZE,
  );

  const bookings = data?.items ?? [];
  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const hasNext = meta?.hasNext ?? false;
  const hasPrev = page > 1;

  const rangeLabel = useMemo(() => {
    if (total === 0) return '';
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, total);
    return `${start}–${end} of ${total}`;
  }, [page, total]);

  return (
    <div className="bg-surface-container-lowest rounded-3xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-8 py-5 flex items-center justify-between border-b border-surface-container-low gap-4 flex-wrap">
        <div>
          <h3 className="text-lg font-bold text-on-surface">All Bookings</h3>
          <p className="text-xs text-secondary uppercase tracking-widest mt-1">
            {isLoading ? 'Loading…' : rangeLabel || 'No bookings yet'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {STATUS_OPTIONS.map((opt) => {
            const active = statusFilter === opt;
            const label = opt || 'All';
            return (
              <button
                key={opt || 'all'}
                onClick={() => setStatusFilter(opt)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest border transition-all ${
                  active
                    ? 'bg-primary text-on-primary border-transparent'
                    : 'bg-surface-container-lowest text-secondary border-outline-variant/30 hover:bg-surface-bright'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      {isLoading && bookings.length === 0 ? (
        <div className="p-12 text-center text-secondary">Loading bookings…</div>
      ) : bookings.length === 0 ? (
        <div className="p-12 text-center text-secondary">No bookings match this filter.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container-low/50 text-secondary uppercase tracking-widest text-[10px]">
                <th className="text-left font-bold py-3 px-6">When</th>
                <th className="text-left font-bold py-3 px-6">Court</th>
                <th className="text-left font-bold py-3 px-6">Player</th>
                <th className="text-left font-bold py-3 px-6">Status</th>
                <th className="text-right font-bold py-3 px-6">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {bookings.map((b) => (
                <tr key={b.booking_id} className="hover:bg-surface-bright transition-colors">
                  <td className="py-3 px-6 text-on-surface tabular-nums">
                    {formatDateTime(b.start_time)}
                  </td>
                  <td className="py-3 px-6 text-on-surface">{b.court_name}</td>
                  <td className="py-3 px-6 text-secondary">
                    {b.status === 'MAINTENANCE' ? '—' : b.user_name}
                  </td>
                  <td className="py-3 px-6">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        statusStyles[b.status] ?? 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right tabular-nums font-medium text-on-surface">
                    {formatPrice(b.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {(hasPrev || hasNext) && (
        <div className="px-8 py-4 flex items-center justify-between border-t border-surface-container-low">
          <p className="text-xs text-secondary uppercase tracking-widest">
            Page {page}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!hasPrev || isFetching}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest border border-outline-variant/40 text-on-surface hover:bg-surface-bright transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNext || isFetching}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest bg-primary text-on-primary hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
