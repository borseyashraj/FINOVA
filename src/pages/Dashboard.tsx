import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import StatCard from '@/components/StatCard';
import TransactionRow from '@/components/TransactionRow';
import IncomeExpenseBars from '@/components/charts/IncomeExpenseBars';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/data/sampleData';

interface Props {
  onNavigate: (id: string) => void;
}

export default function Dashboard({ onNavigate }: Props) {
  const { transactions, customers, suppliers } = useApp();

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const t = transactions.filter((tx) => tx.date === today);
    const todayIncome = t.filter((x) => x.type === 'income').reduce((s, x) => s + x.amount, 0);
    const todayExpense = t.filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
    const allIncome = transactions.filter((x) => x.type === 'income').reduce((s, x) => s + x.amount, 0);
    const allExpense = transactions.filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0);
    return {
      balance: allIncome - allExpense,
      todayIncome,
      todayExpense,
      pendingIn: customers.reduce((s, c) => s + c.outstanding, 0),
      pendingOut: suppliers.reduce((s, s2) => s + s2.pending, 0),
    };
  }, [transactions, customers, suppliers]);

  const weekBars = useMemo(() => {
    const days: { label: string; income: number; expense: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const key = dt.toISOString().slice(0, 10);
      const day = transactions.filter((tx) => tx.date === key);
      days.push({
        label: dt.toLocaleDateString('en-IN', { weekday: 'short' }),
        income: day.filter((x) => x.type === 'income').reduce((s, x) => s + x.amount, 0),
        expense: day.filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0),
      });
    }
    return days;
  }, [transactions]);

  const recent = transactions.slice(0, 6);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Balance hero */}
      <section
        className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-6 sm:p-8 text-white animate-fade-in-up"
      >
        <p className="text-sm font-medium text-navy-200">Current Business Balance</p>
        <p className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight">
          {formatINR(stats.balance)}
        </p>
        <p className="mt-3 text-sm text-navy-200">
          Total money in hand across all your books
        </p>
      </section>

      {/* Stat cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Today's Income" value={stats.todayIncome} change={12} icon="income" delay={50} />
        <StatCard label="Today's Expenses" value={stats.todayExpense} change={-4} icon="expense" delay={100} />
        <StatCard label="Pending Customer Payments" value={stats.pendingIn} icon="pending-in" delay={150} />
        <StatCard label="Pending Supplier Payments" value={stats.pendingOut} icon="pending-out" delay={200} />
      </section>

      {/* Chart */}
      <section className="card p-5 sm:p-6 animate-fade-in-up" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-bold text-navy-900">Income vs Expense</h2>
            <p className="text-xs text-navy-400 mt-0.5">Last 7 days</p>
          </div>
        </div>
        <IncomeExpenseBars data={weekBars} />
      </section>

      {/* Recent transactions */}
      <section
        className="card overflow-hidden animate-fade-in-up"
        style={{ animationDelay: '300ms' }}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-navy-100">
          <h2 className="font-bold text-navy-900">Recent Transactions</h2>
          <button
            onClick={() => onNavigate('transactions')}
            className="flex items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700 transition-colors"
          >
            View All <ArrowRight size={15} />
          </button>
        </div>
        <div className="divide-y divide-navy-50">
          {recent.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
        </div>
      </section>
    </div>
  );
}
