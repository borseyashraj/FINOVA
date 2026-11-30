import { BarChart3 } from 'lucide-react';
import { navItems } from '@/data/navItems';

interface Props {
  active: string;
  onNavigate: (id: string) => void;
}

export default function Sidebar({ active, onNavigate }: Props) {
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-navy-100 bg-white">
      <div className="flex items-center gap-2.5 px-6 h-16 border-b border-navy-100">
        <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center">
          <BarChart3 size={20} className="text-accent-400" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-navy-900">
          FINOVA
        </span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-navy-900 text-white shadow-card'
                  : 'text-navy-500 hover:bg-navy-50 hover:text-navy-900'
              }`}
            >
              <Icon size={19} strokeWidth={2.2} />
              {label}
            </button>
          );
        })}
      </nav>
      <div className="p-4">
        <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 p-4 text-white">
          <p className="text-xs font-medium text-navy-200">Just say it, we'll do the books</p>
          <p className="text-sm font-bold mt-1.5 leading-snug">
            "Sold goods worth ₹2,000" — done.
          </p>
        </div>
      </div>
    </aside>
  );
}
