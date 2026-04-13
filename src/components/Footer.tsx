export function Footer() {
  return (
    <footer className="w-full py-12 border-t border-slate-200/10 bg-slate-50 font-body text-xs tracking-wide">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="text-lg font-bold text-emerald-900">SetPoint</div>
          <p className="text-slate-500 max-w-xs">
            Connecting the world's tennis community through precision technology
            and elite court access.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-emerald-900 font-semibold mb-2">Company</span>
          <a
            className="text-slate-500 hover:text-emerald-700 underline underline-offset-4 decoration-yellow-400 transition-opacity hover:opacity-80"
            href="#"
          >
            About
          </a>
          <a
            className="text-slate-500 hover:text-emerald-700 transition-opacity hover:opacity-80"
            href="#"
          >
            Careers
          </a>
          <a
            className="text-slate-500 hover:text-emerald-700 transition-opacity hover:opacity-80"
            href="#"
          >
            Contact
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-emerald-900 font-semibold mb-2">Legal</span>
          <a
            className="text-slate-500 hover:text-emerald-700 transition-opacity hover:opacity-80"
            href="#"
          >
            Terms
          </a>
          <a
            className="text-slate-500 hover:text-emerald-700 transition-opacity hover:opacity-80"
            href="#"
          >
            Privacy
          </a>
        </div>

        <div className="space-y-4">
          <span className="text-emerald-900 font-semibold block mb-2">
            Newsletter
          </span>
          <div className="flex gap-2">
            <input
              className="bg-surface-container-low border-none rounded-lg px-4 py-2 text-xs w-full focus:ring-1 focus:ring-emerald-900"
              placeholder="Email address"
              type="email"
            />
            <button className="bg-emerald-900 text-white px-4 py-2 rounded-lg font-bold">
              Join
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 mt-12 pt-8 border-t border-slate-200/10 text-center text-slate-500">
        &copy; 2024 SetPoint Tennis. All rights reserved.
      </div>
    </footer>
  );
}
