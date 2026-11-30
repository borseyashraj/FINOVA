import { useMemo, useState } from 'react';
import { CalendarDays, TrendingUp, TrendingDown, Scale } from 'lucide-react';
import IncomeExpenseBars from '@/components/charts/IncomeExpenseBars';
import TrendArea from '@/components/charts/TrendArea';
import { useApp } from '@/store/AppContext';
import { formatINR, type Transaction } from '@/data/sampleData';

type Period = 'daily' | 'weekly' | 'monthly';

interface Summary {
  income: number;
  expense: number;
  net: number;
  txCount: number;
}

function summarize(txs: Transaction[]): Summary {
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, expense, net: income - expense, txCount: txs.length };
}

export default function Reports() {
  const { transactions } = useApp();
  const [period, setPeriod] = useState<Period>('weekly');

  const { daily, weekly, monthly, trend, bars } = useMemo(() => {
    const byDay = new Map<string, { income: number; expense: number }>();
    for (const tx of transactions) {
      const entry = byDay.get(tx.date) ?? { income: 0, expense: 0 };
      if (tx.type === 'income') entry.income += tx.amount;
      else entry.expense += tx.amount;
      byDay.set(tx.date, entry);
    }

    const daily = summarize(
      transactions.filter((t) => t.date === new Date().toISOString().slice(0, 10)),
    );

    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    const weekly = summarize(
      transactions.filter((t) => new Date(t.date).getTime() >= weekStart.getTime()),
    );

    const monthStart = new Date(now);
    monthStart.setDate(now.getDate() - 29);
    const monthly = summarize(
      transactions.filter((t) => new Date(t.date).getTime() >= monthStart.getTime()),
    );

    // 4-week trend
    const trend: { label: string; value: number }[] = [];
    for (let w = 3; w >= 0; w--) {
      const start = new Date(now);
      start.setDate(now.getDate() - (w * 7 + 6));
      const end = new Date(now);
      end.setDate(now.getDate() - w * 7);
      const net = transactions
        .filter((t) => {
          const ts = new Date(t.date).getTime();
          return ts >= start.getTime() && ts <= end.getTime();
        })
        .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
      trend.push({ label: w === 0 ? 'This wk' : `-${w} wk`, value: Math.max(net, 0) });
    }

    // 7-day bar chart
    const bars: { label: string; income: number; expense: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      const e = byDay.get(key) ?? { income: 0, expense: 0 };
      bars.push({
        label: dt.toLocaleDateString('en-IN', { weekday: 'short' }),
        income: e.income,
        expense: e.expense,
      });
    }

    return { daily, weekly, monthly, trend, bars };
  }, [transactions]);

  const active = period === 'daily' ? daily : period === 'weekly' ? weekly : monthly;

  const cards = [
    { label: 'Income', value: active.income, Icon: TrendingUp, color: 'text-accent-600 bg-accent-50' },
    { label: 'Expenses', value: active.expense, Icon: TrendingDown, color: 'text-red-500 bg-red-50' },
    { label: 'Net Profit', value: active.net, Icon: Scale, color: 'text-navy-700 bg-navy-50' },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Period switch */}
      <div className="flex items-center gap-2">
        {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-5 py-2 rounded-full text-sm font-semibold capitalize transition-all ${
              period === p
                ? 'bg-navy-900 text-white shadow-card'
                : 'bg-navy-50 text-navy-500 hover:bg-navy-100'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map(({ label, value, Icon, color }, i) => (
          <div
            key={label}
            className="card card-hover p-5 animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
              <Icon size={20} />
            </div>
            <p className="text-sm text-navy-400 mt-3">{label}</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{formatINR(value)}</p>
            <p className="text-[11px] text-navy-300 mt-1 capitalize">
              {period} · {active.txCount} transactions
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <CalendarDays size={17} className="text-navy-400" />
          <h2 className="font-bold text-navy-900">Daily Breakdown (Last 7 Days)</h2>
        </div>
        <IncomeExpenseBars data={bars} />
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-bold text-navy-900 mb-5">Net Profit Trend (Last 4 Weeks)</h2>
        <TrendArea data={trend} />
      </section>
    </div>
  );
}
