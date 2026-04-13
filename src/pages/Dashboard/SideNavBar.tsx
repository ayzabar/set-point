const navItems = [
  { icon: 'dashboard', label: 'Dashboard', active: true, filled: true },
  { icon: 'calendar_today', label: 'Bookings', active: false },
  { icon: 'event_available', label: 'Availability', active: false },
  { icon: 'settings', label: 'Settings', active: false },
];

export function SideNavBar() {
  return (
    <aside className="h-screen w-64 fixed left-0 top-0 bg-slate-100 flex flex-col py-8 space-y-2 font-body text-sm font-medium uppercase tracking-widest z-20">
      <div className="px-8 mb-10">
        <h1 className="text-xl font-black text-emerald-900">SetPoint</h1>
      </div>

      <nav className="flex-1">
        {navItems.map((item) =>
          item.active ? (
            <a
              key={item.label}
              href="#"
              className="bg-white text-emerald-900 rounded-l-full ml-4 pl-6 py-3 shadow-sm flex items-center gap-3 hover:translate-x-1 transition-transform duration-200"
            >
              <span
                className="material-symbols-outlined"
                style={item.filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ) : (
            <a
              key={item.label}
              href="#"
              className="text-slate-500 hover:text-emerald-800 pl-10 py-3 transition-all flex items-center gap-3 hover:translate-x-1 transition-transform duration-200"
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </a>
          )
        )}
      </nav>

      <div className="px-6 mt-auto">
        <button className="w-full py-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
          <span className="material-symbols-outlined">add_circle</span>
          <span>Quick Book</span>
        </button>

        <div className="mt-8 flex items-center gap-3 px-2">
          <img
            className="w-10 h-10 rounded-full object-cover"
            alt="Club admin avatar"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDkRU_-L6lBnVo7YtxNpGlzwM5kM3KBQBr_igvEKzSt9vlA0ED5jnba7RAtaRZRPk_d0VUq4ad9ba5FoIReYhPyKc1F7wQCpZ36gyAv4GB-_vyv813OQQPiMldurG6Mu9CBKKm7LWkO_fh4P2729ci2cfpaFMpsoTt9TcrqOq3G6d0a3n0ohrLeNz-090so9oKH8QRLISlNwCtFrD9gcTd5S3FNuW7_DUbRxDTdPVKUZzs4i1c5-Jsr1tzuByivbZzuZEKt66h3HJtq"
          />
          <div>
            <p className="text-[10px] font-bold text-emerald-900">Elite Club Admin</p>
            <p className="text-[10px] text-slate-500 lowercase tracking-normal">Admin User Profile</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
