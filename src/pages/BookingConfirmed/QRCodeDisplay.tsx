export function QRCodeDisplay() {
  return (
    <>
      <div className="w-full aspect-square bg-surface-container-low rounded-lg flex flex-col items-center justify-center p-6 border-2 border-dashed border-outline-variant/30 relative">
        <img
          alt="QR Code"
          className="w-48 h-48 opacity-90"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBPjqqNkteLoBHCtXETWT__-Y0RIx5E_l9SPAApICfDMb-4v7Gl9MtjCI5XZmnvba7qUc_tghnxYnsYFtiuevODllMNe_qVdwvRyNnlIE9rjYLFlpg3hPbezH7ntm3dd2UGd7gJNUscBpXQXXDrFCLdr6SP-9H6fX1aygRo0fsvzamq-ogUoRFJF8bsvEJ3RX7rY9bEy0WKgGwe0mZBXeZzEOHrZAio6E5qvFKueV3Gcspx_eWpHoys8Sbqi4ZcHJLU5o3kQ3l45FtA"
        />
        <div className="mt-4 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface/40">
          Scan at Gate Entry
        </div>
      </div>
      <p className="mt-6 text-xs text-on-surface-variant leading-relaxed px-4">
        Please arrive 10 minutes early. Present this QR code at the club
        terminal to unlock the court lights.
      </p>
    </>
  );
}
