import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import MobileNav from '@/components/MobileNav';
import Dashboard from '@/pages/Dashboard';
import Accountant from '@/pages/Accountant';
import Transactions from '@/pages/Transactions';
import Customers from '@/pages/Customers';
import Suppliers from '@/pages/Suppliers';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import { AppProvider } from '@/store/AppContext';

const pages: Record<string, React.ComponentType<{ onNavigate: (id: string) => void }>> = {
  dashboard: Dashboard,
  accountant: Accountant,
  transactions: Transactions,
  customers: Customers,
  suppliers: Suppliers,
  reports: Reports,
  settings: Settings,
};

function Shell() {
  const [active, setActive] = useState('dashboard');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [active]);

  const navigate = (id: string) => setActive(id);
  const Page = pages[active] ?? Dashboard;

  return (
    <div className="flex min-h-screen bg-navy-50/40">
      <Sidebar active={active} onNavigate={navigate} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar active={active} onNavigate={navigate} />
        <main className="flex-1 pb-20 lg:pb-6">
          <Page onNavigate={navigate} />
        </main>
      </div>
      <MobileNav active={active} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
