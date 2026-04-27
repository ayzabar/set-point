interface NoticeBoxProps {
  /** Tenant-supplied long description. When empty, the component renders nothing. */
  description?: string;
  /** Tenant-supplied contact phone, displayed alongside the description. */
  phone?: string;
}

/**
 * Renders the club's own description and contact phone. Returns null when
 * the tenant hasn't filled either field — better than showing a hardcoded
 * placeholder banner.
 */
export function NoticeBox({ description, phone }: NoticeBoxProps) {
  const trimmed = description?.trim();
  const trimmedPhone = phone?.trim();

  if (!trimmed && !trimmedPhone) return null;

  return (
    <div className="bg-surface-container-low border-l-4 border-primary p-6 rounded-r-xl flex gap-4 items-start">
      <span className="material-symbols-outlined text-primary">info</span>
      <div className="space-y-2">
        <h4 className="font-bold text-on-surface">About this club</h4>
        {trimmed && (
          <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">
            {trimmed}
          </p>
        )}
        {trimmedPhone && (
          <p className="text-sm text-secondary">
            <span className="font-bold uppercase tracking-widest text-[10px] mr-2">
              Contact
            </span>
            <a
              href={`tel:${trimmedPhone.replace(/\s+/g, '')}`}
              className="text-primary font-medium hover:underline"
            >
              {trimmedPhone}
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
