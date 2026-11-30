import { useMemo, useState } from 'react';
import { Search, ArrowDownUp, Plus } from 'lucide-react';
import TransactionRow from '@/components/TransactionRow';
import TransactionFormDrawer from '@/components/TransactionFormDrawer';
import { useApp } from '@/store/AppContext';
import { computeIncome, computeExpense, formatINR, type Transaction } from '@/lib/accounting';

type Tab = 'all' | 'income' | 'expense';
type Range = '7' | '30' | 'all';

export default function Transactions() {
  const { transactions } = useApp();
  const [tab, setTab] = useState<Tab>('all');
  const [range, setRange] = useState<Range>('30');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortDesc, setSortDesc] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(transactions.map((t) => t.category)))],
    [transactions],
  );

  const filtered = useMemo(() => {
    const cutoff =
      range === 'all' ? 0 : Date.now() - parseInt(range, 10) * 24 * 60 * 60 * 1000;
    return transactions
      .filter((t) => (tab === 'all' ? true : t.type === tab))
      .filter((t) => new Date(t.tx_date + 'T00:00:00').getTime() >= cutoff)
      .filter((t) => (category === 'All' ? true : t.category === category))
      .filter((t) =>
        query.trim()
          ? t.description.toLowerCase().includes(query.toLowerCase()) ||
            t.party_name.toLowerCase().includes(query.toLowerCase())
          : true,
      )
      .sort((a, b) => {
        const da = a.tx_date + a.tx_time;
        const dbb = b.tx_date + b.tx_time;
        return sortDesc ? dbb.localeCompare(da) : da.localeCompare(dbb);
      });
  }, [transactions, tab, range, category, query, sortDesc]);

  // Accounting totals over the filtered set, consistent with the engine.
  const totals = useMemo(
    () => ({
      income: computeIncome(filtered),
      expense: computeExpense(filtered),
    }),
    [filtered],
  );

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setFormOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-2 gap-4 flex-1">
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-400">Sales & Other Income</p>
            <p className="text-xl sm:text-2xl font-bold text-accent-600 mt-1">
              {formatINR(totals.income)}
            </p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-medium text-navy-400">Purchases & Expenses</p>
            <p className="text-xl sm:text-2xl font-bold text-red-500 mt-1">
              {formatINR(totals.expense)}
            </p>
          </div>
        </div>
        <button
          onClick={openNew}
          className="ml-4 hidden sm:flex items-center gap-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold px-4 py-2.5 text-sm transition-colors"
        >
          <Plus size={17} /> Add
        </button>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-300" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search description or party name..."
              className="w-full rounded-xl bg-navy-50 border border-transparent pl-9 pr-3 py-2.5 text-sm placeholder-navy-300 focus:outline-none focus:bg-white focus:border-accent-500 focus:ring-2 focus:ring-accent-100 transition-all"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl bg-navy-50 border border-transparent px-3 py-2.5 text-sm font-medium text-navy-700 focus:outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as Range)}
            className="rounded-xl bg-navy-50 border border-transparent px-3 py-2.5 text-sm font-medium text-navy-700 focus:outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="all">All time</option>
          </select>
          <button
            onClick={() => setSortDesc((s) => !s)}
            className="flex items-center justify-center gap-2 rounded-xl border border-navy-200 px-4 py-2.5 text-sm font-semibold text-navy-600 hover:bg-navy-50 transition-colors"
          >
            <ArrowDownUp size={15} />
            {sortDesc ? 'Newest' : 'Oldest'}
          </button>
        </div>
        <div className="flex gap-2">
          {(['all', 'income', 'expense'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all ${
                tab === t ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-500 hover:bg-navy-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="divide-y divide-navy-50">
          {filtered.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} onEdit={openEdit} />
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-sm text-navy-400 py-12">
              No transactions match your filters.
            </p>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-navy-300">
        Showing {filtered.length} of {transactions.length} transactions · tap any row to
        edit or delete
      </p>

      {/* Mobile FAB */}
      <button
        onClick={openNew}
        className="sm:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-accent-600 hover:bg-accent-700 text-white shadow-cardHover flex items-center justify-center transition-colors"
        aria-label="Add transaction"
      >
        <Plus size={24} />
      </button>

      {formOpen && (
        <TransactionFormDrawer
          editing={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
