import { useRef, useState } from 'react';
import { useUploadClubImage } from '../../api/hooks';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export function ImageUploader() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadClubImage();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only PNG, JPG, and WebP files are allowed.');
      return;
    }

    if (file.size > MAX_SIZE) {
      setError('File size must be under 10 MB.');
      return;
    }

    // Show local preview immediately
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    uploadMutation.mutate(file, {
      onSuccess: (data) => {
        URL.revokeObjectURL(objectUrl);
        setPreview(data.url);
      },
      onError: () => {
        URL.revokeObjectURL(objectUrl);
        setPreview(null);
        setError('Upload failed. Please try again.');
      },
    });
  };

  return (
    <div className="relative rounded-3xl overflow-hidden aspect-[3/4] group">
      {/* Image or placeholder */}
      {preview || uploadMutation.data?.url ? (
        <img
          className="absolute inset-0 w-full h-full object-cover"
          src={preview ?? uploadMutation.data?.url}
          alt="Club photo"
        />
      ) : (
        <div className="absolute inset-0 bg-surface-container-low flex items-center justify-center">
          <span className="material-symbols-outlined text-6xl text-outline-variant">
            add_photo_alternate
          </span>
        </div>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/90 to-transparent flex flex-col justify-end p-6">
        <p className="text-white text-lg font-bold leading-tight">
          Club Photo
        </p>
        <p className="text-white/70 text-xs mt-2">
          {uploadMutation.isPending
            ? 'Uploading...'
            : 'Upload a photo of your club for customers to see.'}
        </p>

        {error && (
          <p className="text-orange-300 text-xs mt-1 font-medium">{error}</p>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadMutation.isPending}
          className="mt-4 bg-tertiary-fixed text-on-tertiary-fixed py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          {uploadMutation.isPending ? 'Uploading...' : 'Upload Club Photo'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
