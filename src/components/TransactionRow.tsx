import { ArrowDownLeft, ArrowUpRight, Clock, Pencil } from 'lucide-react';
import { formatINR, type Transaction } from '@/lib/accounting';

interface Props {
  tx: Transaction;
  onEdit?: (tx: Transaction) => void;
}

const modeLabels: Record<Transaction['payment_mode'], string> = {
  cash: 'Cash',
  upi: 'UPI',
  bank: 'Bank',
  credit: 'Credit',
};

export default function TransactionRow({ tx, onEdit }: Props) {
  const income = tx.type === 'income';
  const credit = tx.payment_mode === 'credit';
  const date = new Date(tx.tx_date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 hover:bg-navy-50/50 transition-colors ${
        onEdit ? 'cursor-pointer' : ''
      }`}
      onClick={onEdit ? () => onEdit(tx) : undefined}
      role={onEdit ? 'button' : undefined}
    >
      <div
        className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
          income ? 'bg-accent-50 text-accent-600' : 'bg-red-50 text-red-500'
        }`}
      >
        {income ? <ArrowDownLeft size={17} strokeWidth={2.4} /> : <ArrowUpRight size={17} strokeWidth={2.4} />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-navy-900 truncate">{tx.description}</p>
        <p className="text-xs text-navy-400 mt-0.5">
          {date}, {tx.tx_time} · {tx.party_name || tx.category}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`text-sm font-bold ${income ? 'text-accent-600' : 'text-red-500'}`}>
          {income ? '+' : '-'}
          {formatINR(tx.amount)}
        </p>
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium mt-0.5 ${
            credit ? 'text-amber-600' : 'text-navy-400'
          }`}
        >
          {credit && <Clock size={11} />}
          {modeLabels[tx.payment_mode]} · {tx.category}
        </span>
      </div>
      {onEdit && <Pencil size={14} className="text-navy-200 shrink-0" />}
    </div>
  );
}
