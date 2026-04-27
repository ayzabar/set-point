import { Spinner } from '../../../components/Spinner';

interface CheckoutSummaryProps {
  selectedPrice: number | null;
  onProceed: () => void;
  loading?: boolean;
}

export function CheckoutSummary({
  selectedPrice,
  onProceed,
  loading = false,
}: CheckoutSummaryProps) {
  const hasSelection = selectedPrice !== null;

  return (
    <div className="pt-6 border-t border-outline-variant/10 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs text-secondary font-medium">
            {hasSelection ? 'Subtotal (1 Slot)' : 'No slot selected'}
          </p>
          <p className="text-xl font-black">
            {hasSelection ? `₺${selectedPrice.toFixed(2)}` : '₺0.00'}
          </p>
        </div>
        <span className="material-symbols-outlined text-secondary">
          shopping_cart
        </span>
      </div>

      <button
        disabled={!hasSelection || loading}
        onClick={onProceed}
        className={`w-full font-black py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all ${
          hasSelection && !loading
            ? 'bg-tertiary-fixed text-on-tertiary-fixed shadow-tertiary-fixed/20 hover:brightness-110'
            : 'bg-surface-dim text-secondary cursor-not-allowed shadow-none'
        }`}
      >
        {loading && <Spinner />}
        {loading ? 'Reserving...' : 'Proceed to Payment'}
        {!loading && <span className="material-symbols-outlined">arrow_forward</span>}
      </button>
    </div>
  );
}
