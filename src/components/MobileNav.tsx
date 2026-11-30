import { navItems } from '@/data/navItems';

interface Props {
  active: string;
  onNavigate: (id: string) => void;
}

export default function MobileNav({ active, onNavigate }: Props) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-navy-100 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                isActive ? 'text-accent-600' : 'text-navy-400'
              }`}
              aria-label={label}
            >
              <span
                className={`p-1.5 rounded-lg transition-colors ${
                  isActive ? 'bg-accent-50' : ''
                }`}
              >
                <Icon size={20} strokeWidth={2.2} />
              </span>
              <span className="text-[10px] font-medium">{label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
