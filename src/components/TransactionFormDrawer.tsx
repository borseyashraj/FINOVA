import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Drawer from '@/components/Drawer';
import { useApp, type NewTx } from '@/store/AppContext';
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  todayISO,
  nowTime,
  type Transaction,
  type TxType,
  type PaymentMode,
} from '@/lib/accounting';

interface Props {
  editing: Transaction | null;
  onClose: () => void;
}

interface FormState {
  type: TxType;
  amount: string;
  tx_date: string;
  tx_time: string;
  description: string;
  category: string;
  payment_mode: PaymentMode;
  party_name: string;
}

const toForm = (tx: Transaction | null): FormState =>
  tx
    ? {
        type: tx.type,
        amount: String(tx.amount),
        tx_date: tx.tx_date,
        tx_time: tx.tx_time,
        description: tx.description,
        category: tx.category,
        payment_mode: tx.payment_mode,
        party_name: tx.party_name,
      }
    : {
        type: 'income',
        amount: '',
        tx_date: todayISO(),
        tx_time: nowTime(),
        description: '',
        category: 'Sales',
        payment_mode: 'cash',
        party_name: '',
      };

const inputCls =
  'mt-1.5 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent';
const labelCls = 'text-sm font-semibold text-navy-700';

export default function TransactionFormDrawer({ editing, onClose }: Props) {
  const { addTransaction, updateTransaction, deleteTransaction } = useApp();
  const [form, setForm] = useState<FormState>(() => toForm(editing));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }
    if (!form.description.trim()) {
      setError('Please describe the transaction.');
      return;
    }
    setBusy(true);
    setError(null);
    const tx: NewTx = {
      tx_date: form.tx_date,
      tx_time: form.tx_time || nowTime(),
      description: form.description.trim(),
      category: form.category,
      type: form.type,
      payment_mode: form.payment_mode,
      amount,
      party_name: form.party_name.trim(),
      party_id: null,
    };
    const err = editing
      ? await updateTransaction(editing.id, tx)
      : await addTransaction(tx);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  const handleDelete = async () => {
    if (!editing) return;
    setBusy(true);
    const err = await deleteTransaction(editing.id);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  return (
    <Drawer title={editing ? 'Edit Transaction' : 'New Transaction'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Type toggle */}
        <div className="grid grid-cols-2 gap-2">
          {(['income', 'expense'] as TxType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                set('type', t);
                set('category', t === 'income' ? 'Sales' : 'Purchase');
              }}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold capitalize transition-all ${
                form.type === t
                  ? t === 'income'
                    ? 'border-accent-600 bg-accent-50 text-accent-700'
                    : 'border-red-400 bg-red-50 text-red-600'
                  : 'border-navy-200 text-navy-500 hover:border-navy-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="tf-amount" className={labelCls}>Amount (₹)</label>
          <input
            id="tf-amount"
            type="number"
            min="1"
            step="any"
            required
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            className={inputCls}
            placeholder="0"
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="tf-desc" className={labelCls}>Description</label>
          <input
            id="tf-desc"
            required
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className={inputCls}
            placeholder={form.type === 'income' ? 'Sold goods' : 'Bought stock'}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tf-date" className={labelCls}>Date</label>
            <input
              id="tf-date"
              type="date"
              required
              value={form.tx_date}
              onChange={(e) => set('tx_date', e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="tf-time" className={labelCls}>Time</label>
            <input
              id="tf-time"
              type="time"
              value={form.tx_time}
              onChange={(e) => set('tx_time', e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="tf-cat" className={labelCls}>Category</label>
          <select
            id="tf-cat"
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
            className={inputCls}
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tf-mode" className={labelCls}>Payment Mode</label>
          <select
            id="tf-mode"
            value={form.payment_mode}
            onChange={(e) => set('payment_mode', e.target.value as PaymentMode)}
            className={inputCls}
          >
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank">Bank Transfer</option>
            <option value="credit">Credit (udhaar)</option>
          </select>
          {form.payment_mode === 'credit' && (
            <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              Credit entries create a receivable or payable — they do not change
              your available cash.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="tf-party" className={labelCls}>
            Customer / Supplier (optional)
          </label>
          <input
            id="tf-party"
            value={form.party_name}
            onChange={(e) => set('party_name', e.target.value)}
            className={inputCls}
            placeholder="e.g. Rahul Sharma"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-3 transition-colors disabled:opacity-60"
        >
          {busy && <Loader2 size={17} className="animate-spin" />}
          {editing ? 'Save Changes' : 'Add Transaction'}
        </button>

        {editing && (
          <div className="border-t border-navy-100 pt-4">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={busy}
                  className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 text-sm transition-colors disabled:opacity-60"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 rounded-xl border border-navy-200 text-navy-600 font-semibold py-2.5 text-sm hover:bg-navy-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full rounded-xl border border-red-200 text-red-500 font-semibold py-2.5 text-sm hover:bg-red-50 transition-colors"
              >
                Delete Transaction
              </button>
            )}
          </div>
        )}
      </form>
    </Drawer>
  );
}
