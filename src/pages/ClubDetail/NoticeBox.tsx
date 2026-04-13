export function NoticeBox() {
  return (
    <div className="bg-error-container/30 border-l-4 border-error p-6 rounded-r-xl flex gap-4 items-start">
      <span className="material-symbols-outlined text-error">warning</span>
      <div>
        <h4 className="font-bold text-on-error-container">
          Maintenance Notice
        </h4>
        <p className="text-sm text-on-error-container/80">
          Court 3 closed for maintenance until tomorrow 12:00 PM. We apologize
          for the inconvenience.
        </p>
      </div>
    </div>
  );
}
