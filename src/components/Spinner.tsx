interface SpinnerProps {
  /** Tailwind size class, e.g. "w-4 h-4". Defaults to a label-sized 4×4. */
  className?: string;
  label?: string;
}

/**
 * Inline spinner for use inside buttons during pending mutations.
 * Pairs well with `disabled` on the parent control.
 */
export function Spinner({ className = 'w-4 h-4', label = 'Loading' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block ${className} border-2 border-current border-t-transparent rounded-full animate-spin align-[-2px]`}
    />
  );
}
