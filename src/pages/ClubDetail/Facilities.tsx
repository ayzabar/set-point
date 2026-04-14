import type { Court } from '../../types';

const facilities = [
  { icon: 'shower', label: 'Luxury Showers' },
  { icon: 'coffee', label: 'Club Cafe' },
  { icon: 'shopping_basket', label: 'Pro Shop' },
  { icon: 'local_parking', label: 'Free Parking' },
];

interface FacilitiesProps {
  courts?: Court[];
}

export function Facilities({ courts }: FacilitiesProps) {
  return (
    <div className="space-y-8">
      {/* Courts */}
      {courts && courts.length > 0 && (
        <div className="bg-surface-container-low rounded-xl p-8 space-y-6">
          <h3 className="font-label text-sm font-bold uppercase tracking-widest text-primary">
            Available Courts
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {courts.map((court) => (
              <div
                key={court.id}
                className="flex items-center gap-3 bg-surface-container-lowest p-3 rounded-lg"
              >
                <span className="material-symbols-outlined text-primary">
                  {court.isIndoor ? 'roofing' : 'wb_sunny'}
                </span>
                <div>
                  <p className="font-medium text-sm">{court.name}</p>
                  <p className="text-xs text-secondary">
                    {court.surfaceType} · {court.isIndoor ? 'Indoor' : 'Outdoor'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-surface-container-low rounded-xl p-8 space-y-6">
          <h3 className="font-label text-sm font-bold uppercase tracking-widest text-primary">
            Club Facilities
          </h3>
          <div className="grid grid-cols-2 gap-6">
            {facilities.map((f) => (
              <div key={f.icon} className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">
                  {f.icon}
                </span>
                <span className="font-medium">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-container-low rounded-xl overflow-hidden min-h-[200px]">
          <img
            className="w-full h-full object-cover opacity-80"
            alt="Map of club location"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB0C2TfkrYaF-ki_KEs01mLr80Zid8WyRXNFh6XVPzYYgknAzddFI6MpuGLSo-sNWTY3nXFr5-mW6ly6LuStBELIt-3EYaU27im6v4Xwzbj33Tk1BcDGDLFNX5RHzVAuo5_1VJgQm86WypFNGi8FP31hwKwZKl43p9UA4aiwTzIiwA1r-TIRnDvPvWpLPqIJ2VN7f9H-6Ngu8myKtf_3T0WhQCtSRwnYM8eCspWUuMDS8I7Eu-rVQwks4hjIerlZ9INFu86UrapwZP5"
          />
        </div>
      </div>
    </div>
  );
}
