import { useNavigate } from 'react-router-dom';
import type { Tenant } from '../types';

interface SearchResultCardProps {
  tenant: Tenant;
  price: number;
  ratingLabel: string;
  highlighted?: boolean;
  verified?: boolean;
  distanceKm?: number | null;
}

function mapsUrl(tenant: Tenant): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tenant.name} ${tenant.city}`)}`;
}

export function SearchResultCard({
  tenant,
  price,
  ratingLabel,
  highlighted = false,
  verified = false,
  distanceKm = null,
}: SearchResultCardProps) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/club/${tenant.id}`)}
      className={`group bg-surface-container-lowest p-4 rounded-xl sunlight-shadow hover:bg-surface-bright transition-all cursor-pointer ${
        highlighted ? 'border-l-4 border-tertiary-fixed' : ''
      }`}
    >
      <div className="flex gap-4">
        <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
          <img
            className="w-full h-full object-cover"
            src={tenant.imageUrl}
            alt={tenant.name}
          />
        </div>

        <div className="flex flex-col justify-between py-1 flex-1">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-primary text-lg">{tenant.name}</h3>
              {verified && (
                <span
                  className="material-symbols-outlined text-tertiary-fixed-dim text-sm"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-secondary font-medium">
              <span className="material-symbols-outlined text-sm">
                location_on
              </span>
              <span>
                {tenant.address}, {tenant.city}
              </span>
              {distanceKm != null && (
                <>
                  <span className="mx-1">·</span>
                  <span className="text-primary font-bold">
                    {distanceKm < 1
                      ? `${Math.round(distanceKm * 1000)} m`
                      : `${distanceKm.toFixed(1)} km`}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold bg-surface-container px-2 py-1 rounded text-primary">
              {ratingLabel}
            </span>
            <span className="text-sm font-black text-on-surface">
              {price} ₺<span className="font-medium text-xs">/hr</span>
            </span>
          </div>
        </div>
      </div>

      {/* "Open in Maps" link */}
      <div className="mt-3 flex justify-end">
        <a
          href={mapsUrl(tenant)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-container transition-colors"
        >
          <span className="material-symbols-outlined text-sm">map</span>
          Haritada Gör
        </a>
      </div>
    </div>
  );
}
