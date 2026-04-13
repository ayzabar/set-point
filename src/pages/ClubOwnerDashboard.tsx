import { SideNavBar } from './Dashboard/SideNavBar';
import { DashboardHeader } from './Dashboard/DashboardHeader';
import { KPIGrid } from './Dashboard/KPIGrid';
import { CalendarGrid } from './Dashboard/CalendarGrid';
import { UtilityPanel } from './Dashboard/UtilityPanel';

export default function ClubOwnerDashboard() {
  return (
    <div className="bg-surface text-on-surface antialiased flex">
      <SideNavBar />

      {/* Main Content Canvas */}
      <main className="ml-64 flex-1 min-h-screen">
        <DashboardHeader />
        <KPIGrid />

        <section className="px-12 py-8 flex gap-8">
          <div className="flex-1">
            <CalendarGrid />
          </div>

          <div className="w-80">
            <UtilityPanel />
          </div>
        </section>
      </main>
    </div>
  );
}
