import type { Tenant } from '../types';

interface ClubCardProps {
  tenant: Tenant;
}

export function ClubCard({ tenant }: ClubCardProps) {
  return (
    <div className="group bg-surface-container-lowest rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-500">
      <div className="h-64 overflow-hidden relative">
        <img
          alt={tenant.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          src={tenant.imageUrl}
        />
        <div className="absolute top-4 right-4 bg-surface-container-lowest/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1">
          <span
            className="material-symbols-outlined text-tertiary text-sm"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            star
          </span>
          <span className="font-bold text-sm">{tenant.rating}</span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-black text-on-surface mb-1">
          {tenant.name}
        </h3>
        <p className="text-secondary font-medium flex items-center gap-1 mb-6">
          <span className="material-symbols-outlined text-sm">pin_drop</span>
          {tenant.address}, {tenant.city}
        </p>
        <div className="flex justify-between items-center">
          <div>
            <span className="text-xs font-label uppercase tracking-tighter text-outline block">
              Starting at
            </span>
            <span className="text-lg font-black text-primary">$45/hr</span>
          </div>
          <button className="bg-primary-container text-on-primary-container px-6 py-3 rounded-xl font-bold hover:bg-primary hover:text-white transition-colors">
            View Slots
          </button>
        </div>
      </div>
    </div>
  );
}
