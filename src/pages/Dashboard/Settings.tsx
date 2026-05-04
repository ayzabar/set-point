import { ClubProfileForm } from './ClubProfileForm';

export function Settings() {
  return (
    <>
      <header className="h-24 px-12 flex items-center sticky top-0 bg-surface/80 backdrop-blur-md z-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-on-surface">Settings</h2>
          <p className="text-sm text-secondary font-medium uppercase tracking-widest mt-1">
            Manage your club's public profile
          </p>
        </div>
      </header>

      <section className="px-12 py-8">
        <ClubProfileForm />
      </section>
    </>
  );
}
