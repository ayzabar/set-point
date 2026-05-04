import { useState } from 'react';
import { useOwnCourts, useDeleteCourt } from '../../api/hooks';
import { CourtModal } from './CourtModal';
import { CourtCardSkeleton } from '../../components/Skeleton';
import type { Court } from '../../types';

/** Surface-type color map — earth tone for clay, green for grass, etc. */
const surfaceBadge: Record<Court['surfaceType'], { bg: string; text: string }> = {
  CLAY:      { bg: 'bg-amber-100',  text: 'text-amber-800' },
  HARD:      { bg: 'bg-sky-100',    text: 'text-sky-800' },
  GRASS:     { bg: 'bg-emerald-100', text: 'text-emerald-800' },
  SYNTHETIC: { bg: 'bg-violet-100', text: 'text-violet-800' },
};

const envBadge = {
  indoor:  { bg: 'bg-surface-container-high', text: 'text-secondary' },
  outdoor: { bg: 'bg-tertiary-fixed/20',      text: 'text-on-tertiary-fixed' },
};

export function CourtsManagement() {
  const { data: courts, isLoading } = useOwnCourts();
  const deleteCourt = useDeleteCourt();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);

  const openAdd = () => {
    setEditingCourt(null);
    setModalOpen(true);
  };

  const openEdit = (court: Court) => {
    setEditingCourt(court);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCourt(null);
  };

  const handleDelete = (court: Court) => {
    if (!window.confirm(`Delete "${court.name}"? This cannot be undone.`)) return;
    deleteCourt.mutate(court.id);
  };

  return (
    <>
      {/* Header */}
      <header className="h-24 px-12 flex items-center justify-between sticky top-0 bg-surface/80 backdrop-blur-md z-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-on-surface">
            Court Management
          </h2>
          <p className="text-sm text-secondary font-medium uppercase tracking-widest mt-1">
            Add, edit &amp; configure your courts
          </p>
        </div>

        <button
          onClick={openAdd}
          className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-bold text-sm tracking-tight flex items-center gap-2 hover:opacity-90 transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">add_circle</span>
          Add New Court
        </button>
      </header>

      {/* Court Grid */}
      <section className="px-12 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <CourtCardSkeleton key={i} />
            ))}
          </div>
        ) : !courts || courts.length === 0 ? (
          <div className="text-center py-24 bg-surface-container-lowest rounded-3xl shadow-sm">
            <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 block">
              sports_tennis
            </span>
            <p className="text-lg font-bold text-on-surface mb-2">No courts yet</p>
            <p className="text-sm text-secondary mb-6">
              Add your first court to start managing bookings.
            </p>
            <button
              onClick={openAdd}
              className="bg-primary text-on-primary px-6 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-all"
            >
              Add Your First Court
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {courts.map((court) => {
              const sb = surfaceBadge[court.surfaceType];
              const eb = court.isIndoor ? envBadge.indoor : envBadge.outdoor;

              return (
                <div
                  key={court.id}
                  className="bg-surface-container-lowest rounded-2xl shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  {/* Top: Name + Badges */}
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-bold text-primary leading-tight">
                        {court.name}
                      </h3>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(court)}
                          className="text-secondary hover:text-primary transition-colors p-1"
                          aria-label="Edit court"
                        >
                          <span className="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(court)}
                          disabled={deleteCourt.isPending}
                          className="text-secondary hover:text-error transition-colors p-1 disabled:opacity-50"
                          aria-label="Delete court"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      <span
                        className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${sb.bg} ${sb.text}`}
                      >
                        {court.surfaceType}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${eb.bg} ${eb.text}`}
                      >
                        {court.isIndoor ? 'Indoor' : 'Outdoor'}
                      </span>
                    </div>
                  </div>

                  {/* Bottom: Price */}
                  <div className="flex items-end justify-between pt-4 border-t border-surface-container-low">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-secondary mb-1">
                        Base Price
                      </p>
                      <p className="text-2xl font-black text-on-surface tracking-tighter">
                        {court.baseHourlyPrice} ₺
                        <span className="text-xs font-medium text-secondary">/hr</span>
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-xl">
                        sports_tennis
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CourtModal
        open={modalOpen}
        onClose={closeModal}
        court={editingCourt}
      />
    </>
  );
}
