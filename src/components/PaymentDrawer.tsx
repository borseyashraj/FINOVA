import { useState } from 'react';
import { Check } from 'lucide-react';
import Drawer from '@/components/Drawer';
import { formatINR } from '@/data/sampleData';

interface Props {
  title: string;
  subtitle: string;
  maxAmount: number;
  onClose: () => void;
  onSubmit: (amount: number) => void;
}

export default function PaymentDrawer({ title, subtitle, maxAmount, onClose, onSubmit }: Props) {
  const [amount, setAmount] = useState(String(maxAmount));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseFloat(amount);
    if (Number.isFinite(n) && n > 0) onSubmit(n);
  };

  return (
    <Drawer title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <div>
          <p className="text-sm font-medium text-navy-500">{subtitle}</p>
          <p className="text-2xl font-bold text-navy-900 mt-1">{formatINR(maxAmount)} pending</p>
        </div>
        <div>
          <label htmlFor="pay-amount" className="text-sm font-semibold text-navy-700">
            Amount received (₹)
          </label>
          <input
            id="pay-amount"
            type="number"
            min="1"
            max={maxAmount}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-2 w-full rounded-xl border border-navy-200 px-4 py-3 text-lg font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
            autoFocus
          />
        </div>
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-3 transition-colors"
        >
          <Check size={18} />
          Record Payment
        </button>
      </form>
    </Drawer>
  );
}
