import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="max-w-md text-center">
        <p className="font-label text-sm font-bold uppercase tracking-widest text-primary mb-3">
          Error 404
        </p>
        <h1 className="text-5xl font-black tracking-tight text-on-surface mb-4">
          Page not found
        </h1>
        <p className="text-secondary mb-8">
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            to="/"
            className="bg-primary text-on-primary font-bold py-2.5 px-5 rounded-lg hover:opacity-90 transition"
          >
            Back home
          </Link>
          <Link
            to="/search"
            className="border border-primary text-primary font-bold py-2.5 px-5 rounded-lg hover:bg-primary/5 transition"
          >
            Find a court
          </Link>
        </div>
      </div>
    </div>
  );
}
