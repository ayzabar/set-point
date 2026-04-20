import { Outlet } from 'react-router-dom';
import { SideNavBar } from './Dashboard/SideNavBar';

export default function ClubOwnerDashboard() {
  return (
    <div className="bg-surface text-on-surface antialiased flex">
      <SideNavBar />

      {/* Main Content Canvas — child routes render here */}
      <main className="ml-64 flex-1 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
