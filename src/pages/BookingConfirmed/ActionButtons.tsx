import { useNavigate } from 'react-router-dom';
import { useBookingStore } from '../../store/useBookingStore';

export function ActionButtons() {
  const navigate = useNavigate();
  const clearPendingSlot = useBookingStore((s) => s.clearPendingSlot);

  const handleBackToHome = () => {
    clearPendingSlot();
    navigate('/');
  };

  return (
    <div className="flex flex-col space-y-3 pt-4">
      <button className="w-full bg-gradient-to-br from-primary to-primary-container text-white py-4 rounded-md font-bold flex items-center justify-center space-x-2 shadow-md hover:opacity-90 transition-all active:scale-[0.98]">
        <span className="material-symbols-outlined">event_available</span>
        <span>Add to Calendar</span>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button className="bg-surface-container-highest text-on-surface py-4 rounded-md font-bold flex items-center justify-center space-x-2 hover:bg-surface-bright transition-colors border border-outline-variant/10">
          <span className="material-symbols-outlined text-sm">share</span>
          <span>Share</span>
        </button>
        <button className="bg-surface-container-highest text-on-surface py-4 rounded-md font-bold flex items-center justify-center space-x-2 hover:bg-surface-bright transition-colors border border-outline-variant/10">
          <span className="material-symbols-outlined text-sm">download</span>
          <span>Save PDF</span>
        </button>
      </div>

      <button
        onClick={handleBackToHome}
        className="w-full mt-4 py-4 text-primary font-bold hover:underline underline-offset-8 transition-all flex items-center justify-center group"
      >
        <span className="material-symbols-outlined mr-2 group-hover:-translate-x-1 transition-transform">
          arrow_back
        </span>
        <span>Back to Home</span>
      </button>
    </div>
  );
}
