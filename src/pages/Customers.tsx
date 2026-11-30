import { useMemo, useState } from 'react';
import { Users, Phone, Wallet, ArrowRight, History, Plus, Loader2, Trash2, UserPlus, ShoppingCart } from 'lucide-react';
import Drawer from '@/components/Drawer';
import PaymentDrawer from '@/components/PaymentDrawer';
import TransactionRow from '@/components/TransactionRow';
import TransactionFormDrawer from '@/components/TransactionFormDrawer';
import { useApp } from '@/store/AppContext';
import {
  customerBalance,
  formatINR,
  todayISO,
  nowTime,
  type Customer,
  type Transaction,
} from '@/lib/accounting';

export default function Customers() {
  const {
    customers,
    transactions,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addTransaction,
  } = useApp();

  const [selected, setSelected] = useState<Customer | null>(null);
  const [paying, setPaying] = useState<Customer | null>(null);
  const [creditSaleFor, setCreditSaleFor] = useState<Customer | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const balances = useMemo(
    () => new Map(customers.map((c) => [c.id, customerBalance(c, transactions)])),
    [customers, transactions],
  );
  const totalOutstanding = useMemo(
    () => Array.from(balances.values()).reduce((s, v) => s + v, 0),
    [balances],
  );
  const withDues = useMemo(
    () => Array.from(balances.values()).filter((v) => v > 0).length,
    [balances],
  );

  const closeAll = () => {
    setSelected(null);
    setPaying(null);
    setCreditSaleFor(null);
    setConfirmDelete(false);
  };

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setError(null);
    setFormOpen(true);
  };

  const submitParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    const err = editing
      ? await updateCustomer(editing.id, { name: name.trim(), phone: phone.trim() })
      : await addCustomer({ name: name.trim(), phone: phone.trim() });
    setBusy(false);
    if (err) setError(err);
    else setFormOpen(false);
  };

  const handleDelete = async () => {
    if (!editing) return;
    setBusy(true);
    const err = await deleteCustomer(editing.id);
    setBusy(false);
    if (err) setError(err);
    else setFormOpen(false);
  };

  const history = (c: Customer) =>
    transactions
      .filter((t) => t.party_id === c.id)
      .sort((a, b) => (b.tx_date + b.tx_time).localeCompare(a.tx_date + a.tx_time));

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Total Customers</p>
          <p className="text-2xl font-bold text-navy-900">{customers.length}</p>
        </div>
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
            <Wallet size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Total Receivables</p>
          <p className="text-2xl font-bold text-navy-900">{formatINR(totalOutstanding)}</p>
        </div>
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <History size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Customers with Dues</p>
          <p className="text-2xl font-bold text-navy-900">{withDues}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-bold text-navy-900">All Customers</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold px-4 py-2 text-sm transition-colors"
        >
          <UserPlus size={16} /> Add Customer
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="divide-y divide-navy-50">
          {customers.map((c) => {
            const bal = balances.get(c.id) ?? 0;
            return (
              <button
                key={c.id}
                onClick={() => setSelected(c)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-navy-50/50 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm font-bold shrink-0">
                  {c.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900 truncate">{c.name}</p>
                  <p className="text-xs text-navy-400 flex items-center gap-1 mt-0.5">
                    <Phone size={11} /> {c.phone || 'No phone'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {bal > 0 ? (
                    <span className="inline-block text-xs font-bold text-amber-700 bg-amber-50 rounded-full px-2.5 py-1">
                      {formatINR(bal)} due
                    </span>
                  ) : (
                    <span className="inline-block text-xs font-semibold text-accent-700 bg-accent-50 rounded-full px-2.5 py-1">
                      Settled
                    </span>
                  )}
                </div>
                <ArrowRight size={16} className="text-navy-300 shrink-0" />
              </button>
            );
          })}
          {customers.length === 0 && (
            <p className="text-center text-sm text-navy-400 py-10">
              No customers yet. Add your first customer to start tracking udhaar.
            </p>
          )}
        </div>
      </div>

      {/* Customer detail */}
      {selected && (() => {
        const bal = balances.get(selected.id) ?? 0;
        return (
          <Drawer title={selected.name} onClose={closeAll}>
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-2xl bg-navy-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-navy-900 text-white flex items-center justify-center font-bold">
                    {selected.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-navy-900">{selected.name}</p>
                    <p className="text-xs text-navy-400">{selected.phone || 'No phone'}</p>
                  </div>
                </div>
                <button
                  onClick={() => openEdit(selected)}
                  className="text-xs font-semibold text-navy-500 hover:text-navy-800 underline underline-offset-2"
                >
                  Edit
                </button>
              </div>
              <div className="rounded-2xl border border-navy-100 p-4">
                <p className="text-xs font-medium text-navy-400">Outstanding Receivable</p>
                <p className="text-3xl font-extrabold text-navy-900 mt-1">{formatINR(bal)}</p>
                {bal > 0 && (
                  <button
                    onClick={() => {
                      setPaying(selected);
                      setSelected(null);
                    }}
                    className="mt-4 w-full rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-2.5 transition-colors"
                  >
                    Record Payment
                  </button>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-bold text-navy-900">Transaction History</p>
                  <button
                    onClick={() => {
                      setCreditSaleFor(selected);
                      setSelected(null);
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-accent-600 hover:text-accent-700"
                  >
                    <ShoppingCart size={14} /> New Credit Sale
                  </button>
                </div>
                <div className="space-y-2">
                  {history(selected).map((t) => (
                    <div key={t.id} className="rounded-xl bg-navy-50/60 overflow-hidden">
                      <TransactionRow tx={t} />
                    </div>
                  ))}
                  {history(selected).length === 0 && (
                    <p className="text-sm text-navy-400 py-6 text-center">
                      No transactions with this customer yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Drawer>
        );
      })()}

      {/* Add/edit customer */}
      {formOpen && (
        <Drawer title={editing ? 'Edit Customer' : 'Add Customer'} onClose={() => setFormOpen(false)}>
          <form onSubmit={submitParty} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="cu-name" className="text-sm font-semibold text-navy-700">Name</label>
              <input
                id="cu-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                placeholder="Rahul Sharma"
              />
            </div>
            <div>
              <label htmlFor="cu-phone" className="text-sm font-semibold text-navy-700">Phone</label>
              <input
                id="cu-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                placeholder="+91 98765 43210"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-3 transition-colors disabled:opacity-60"
            >
              {busy && <Loader2 size={17} className="animate-spin" />}
              {editing ? 'Save Changes' : 'Add Customer'}
            </button>
            {editing && (
              <div className="border-t border-navy-100 pt-4">
                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={busy}
                      className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 text-sm"
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 rounded-xl border border-navy-200 text-navy-600 font-semibold py-2.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 text-red-500 font-semibold py-2.5 text-sm hover:bg-red-50"
                  >
                    <Trash2 size={15} /> Delete Customer
                  </button>
                )}
              </div>
            )}
          </form>
        </Drawer>
      )}

      {/* Record payment */}
      {paying && (
        <PaymentDrawer
          title="Record Payment"
          subtitle={`From ${paying.name}`}
          maxAmount={balances.get(paying.id) ?? 0}
          onClose={closeAll}
          onSubmit={async (amount) => {
            const err = await addTransaction({
              tx_date: todayISO(),
              tx_time: nowTime(),
              description: 'Payment received from customer',
              category: 'Payment Received',
              type: 'income',
              payment_mode: 'cash',
              amount,
              party_name: paying.name,
              party_id: paying.id,
            });
            if (!err) closeAll();
          }}
        />
      )}

      {/* New credit sale for this customer */}
      {creditSaleFor && (
        <CreditSaleDrawer
          customer={creditSaleFor}
          onClose={closeAll}
        />
      )}

      {formOpen && <TransactionFormDrawer editing={null} onClose={() => {}} />}
    </div>
  );
}

function CreditSaleDrawer({
  customer,
  onClose,
}: {
  customer: Customer;
  onClose: () => void;
}) {
  const { addTransaction } = useApp();
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('Goods sold on credit');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    setBusy(true);
    const err = await addTransaction({
      tx_date: todayISO(),
      tx_time: nowTime(),
      description: desc.trim(),
      category: 'Sales',
      type: 'income',
      payment_mode: 'credit',
      amount: amt,
      party_name: customer.name,
      party_id: customer.id,
    });
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  return (
    <Drawer title="New Credit Sale" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
        <p className="text-sm text-navy-500">
          Credit sale to <strong>{customer.name}</strong> — this adds to their
          receivable without changing your cash.
        </p>
        <div>
          <label htmlFor="cs-amount" className="text-sm font-semibold text-navy-700">Amount (₹)</label>
          <input
            id="cs-amount"
            type="number"
            min="1"
            step="any"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
            placeholder="0"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="cs-desc" className="text-sm font-semibold text-navy-700">Description</label>
          <input
            id="cs-desc"
            required
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-3 transition-colors disabled:opacity-60"
        >
          {busy && <Loader2 size={17} className="animate-spin" />}
          Record Credit Sale
        </button>
      </form>
    </Drawer>
  );
}
