import type { Tenant } from '../types';

interface ClubCardProps {
  tenant: Tenant;
}

export function ClubCard({ tenant }: ClubCardProps) {
  return (
    <div className="sp-club-card h-[320px]">
      <img
        src={tenant.imageUrl}
        alt={tenant.name}
        className="w-full h-full object-cover"
      />
      {/* Static gradient + info */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
        <div className="flex items-center gap-1 mb-1">
          <span className="material-symbols-outlined text-tertiary-fixed text-[14px]">star</span>
          <span className="font-bold text-xs">{tenant.rating}</span>
        </div>
        <div className="font-black text-lg tracking-tight">{tenant.name}</div>
        <div className="text-xs opacity-80">{tenant.address} · {tenant.city}</div>
      </div>
      {/* Hover overlay */}
      <div className="sp-club-overlay">
        <div className="sp-book-btn">Book Now →</div>
      </div>
    </div>
  );
}
