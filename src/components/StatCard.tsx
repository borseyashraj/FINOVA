import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { formatINR } from '@/data/sampleData';

interface StatCardProps {
  label: string;
  value: number;
  change?: number;
  icon: 'income' | 'expense' | 'pending-in' | 'pending-out' | 'balance';
  delay?: number;
}

const iconMap = {
  income: { Icon: TrendingUp, bg: 'bg-accent-50', fg: 'text-accent-600' },
  expense: { Icon: TrendingDown, bg: 'bg-red-50', fg: 'text-red-500' },
  'pending-in': { Icon: Wallet, bg: 'bg-blue-50', fg: 'text-blue-600' },
  'pending-out': { Icon: Wallet, bg: 'bg-amber-50', fg: 'text-amber-600' },
  balance: { Icon: Wallet, bg: 'bg-navy-50', fg: 'text-navy-700' },
};

export default function StatCard({ label, value, change, icon, delay = 0 }: StatCardProps) {
  const { Icon, bg, fg } = iconMap[icon];
  const positive = (change ?? 0) >= 0;
  return (
    <div
      className="card card-hover p-5 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl ${bg} ${fg} flex items-center justify-center`}>
          <Icon size={20} strokeWidth={2.2} />
        </div>
        {change !== undefined && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              positive ? 'text-accent-700 bg-accent-50' : 'text-red-600 bg-red-50'
            }`}
          >
            {positive ? '+' : ''}
            {change}% this week
          </span>
        )}
      </div>
      <p className="mt-4 text-sm text-navy-400 font-medium">{label}</p>
      <p className="mt-1 text-2xl font-bold text-navy-900 tracking-tight">{formatINR(value)}</p>
    </div>
  );
}
