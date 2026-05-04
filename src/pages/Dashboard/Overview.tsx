import { DashboardHeader } from './DashboardHeader';
import { KPIGrid } from './KPIGrid';
import { CalendarGrid } from './CalendarGrid';
import { UtilityPanel } from './UtilityPanel';
import { BookingsTable } from './BookingsTable';

export function Overview() {
  return (
    <>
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

      <section className="px-12 pb-12">
        <BookingsTable />
      </section>
    </>
  );
}
