import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Tenant } from '../../types';

// Fix default marker icon paths broken by bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

/** Approximate coordinates for major Turkish cities (fallback when backend doesn't provide lat/lng). */
const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Ankara:   { lat: 39.9334, lng: 32.8597 },
  İstanbul: { lat: 41.0082, lng: 28.9784 },
  Istanbul: { lat: 41.0082, lng: 28.9784 },
  İzmir:    { lat: 38.4192, lng: 27.1287 },
  Izmir:    { lat: 38.4192, lng: 27.1287 },
  Antalya:  { lat: 36.8969, lng: 30.7133 },
  Bursa:    { lat: 40.1885, lng: 29.0610 },
  Adana:    { lat: 37.0000, lng: 35.3213 },
  Konya:    { lat: 37.8746, lng: 32.4932 },
  Gaziantep:{ lat: 37.0662, lng: 37.3833 },
  Mersin:   { lat: 36.8121, lng: 34.6415 },
  Trabzon:  { lat: 41.0027, lng: 39.7168 },
};

/** Return tenant coordinates, falling back to a jittered city center. */
function getTenantCoords(tenant: Tenant, index: number): [number, number] {
  if (tenant.latitude != null && tenant.longitude != null) {
    return [tenant.latitude, tenant.longitude];
  }
  const city = CITY_COORDS[tenant.city];
  if (city) {
    // Small deterministic offset so pins for the same city don't stack
    const jitter = (index + 1) * 0.008;
    return [city.lat + jitter * Math.cos(index), city.lng + jitter * Math.sin(index)];
  }
  // Ultimate fallback: center of Turkey
  return [39.9334 + index * 0.01, 32.8597 + index * 0.01];
}

function mapsUrl(tenant: Tenant): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tenant.name} ${tenant.city}`)}`;
}

interface ResultMapProps {
  tenants: Tenant[];
}

export function ResultMap({ tenants }: ResultMapProps) {
  // Compute center from first tenant or default to Ankara
  const firstCoords = tenants.length > 0 ? getTenantCoords(tenants[0], 0) : [39.9334, 32.8597] as [number, number];

  return (
    <section className="flex-grow relative h-[400px] md:h-[calc(100vh-80px)] overflow-hidden">
      <MapContainer
        center={firstCoords}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {tenants.map((tenant, i) => {
          const coords = getTenantCoords(tenant, i);
          return (
            <Marker key={tenant.id} position={coords}>
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-bold text-sm" style={{ color: '#004228' }}>
                    {tenant.name}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs" style={{ color: '#555f71' }}>
                    <span>⭐ {tenant.rating}</span>
                    <span className="mx-1">·</span>
                    <span>{tenant.city}</span>
                  </div>
                  <a
                    href={mapsUrl(tenant)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 inline-block text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background: '#004228', color: '#ffffff' }}
                  >
                    Haritada Gör
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </section>
  );
}

export { CITY_COORDS, getTenantCoords };
