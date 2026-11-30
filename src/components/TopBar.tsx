import { useState } from 'react';
import { BarChart3, Bell, Search } from 'lucide-react';
import { navItems } from '@/data/navItems';
import { useApp } from '@/store/AppContext';

interface Props {
  active: string;
  onNavigate: (id: string) => void;
}

export default function TopBar({ active, onNavigate }: Props) {
  const { settings } = useApp();
  const [q, setQ] = useState('');
  const current = navItems.find((n) => n.id === active);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-navy-100">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <div className="lg:hidden flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center">
            <BarChart3 size={17} className="text-accent-400" />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-navy-900">FINOVA</span>
        </div>
        <h1 className="hidden lg:block text-lg font-bold text-navy-900">
          {current?.label}
        </h1>
        <div className="flex-1" />
        <div className="relative hidden sm:block w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-300" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-xl bg-navy-50 border border-transparent pl-9 pr-3 py-2 text-sm placeholder-navy-300 focus:outline-none focus:bg-white focus:border-accent-500 focus:ring-2 focus:ring-accent-100 transition-all"
          />
        </div>
        <button
          className="relative p-2.5 rounded-xl hover:bg-navy-50 text-navy-500 transition-colors"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <div className="flex items-center gap-2.5 pl-2 border-l border-navy-100">
          <div className="w-9 h-9 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm font-bold">
            {settings.ownerName.split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </div>
          <div className="hidden md:block leading-tight">
            <p className="text-sm font-semibold text-navy-900">{settings.ownerName}</p>
            <p className="text-[11px] text-navy-400">{settings.businessName}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
