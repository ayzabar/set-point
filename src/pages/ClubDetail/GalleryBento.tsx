interface GalleryBentoProps {
  /** Primary tenant image URL from the API. */
  imageUrl?: string;
  /** Tenant name, used for accessible alt text. */
  tenantName?: string;
}

const FALLBACK =
  'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1200&q=70';

/**
 * Bento-grid hero gallery. Today the API exposes a single `imageUrl`;
 * we render it as the dominant tile and tile two muted decorative variants
 * so the visual stays balanced. When the API grows a multi-image field,
 * this component should accept an `images: string[]` prop instead.
 */
export function GalleryBento({ imageUrl, tenantName = 'Tennis club' }: GalleryBentoProps) {
  const primary = imageUrl || FALLBACK;

  return (
    <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[500px]">
      <div className="col-span-3 row-span-2 rounded-xl overflow-hidden bg-surface-container">
        <img
          className="w-full h-full object-cover"
          alt={`${tenantName} — main view`}
          src={primary}
          loading="lazy"
        />
      </div>

      <div className="col-span-1 row-span-1 rounded-xl overflow-hidden bg-surface-container">
        <img
          className="w-full h-full object-cover opacity-90"
          alt={`${tenantName} — alternate view`}
          src={primary}
          loading="lazy"
          style={{ filter: 'saturate(0.85) brightness(0.95)' }}
        />
      </div>

      <div className="col-span-1 row-span-1 rounded-xl overflow-hidden relative bg-surface-container">
        <img
          className="w-full h-full object-cover opacity-90"
          alt={`${tenantName} — alternate view`}
          src={primary}
          loading="lazy"
          style={{ filter: 'saturate(0.7) brightness(0.85)' }}
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
          <span className="text-white font-bold text-sm uppercase tracking-widest">
            More photos soon
          </span>
        </div>
      </div>
    </div>
  );
}
