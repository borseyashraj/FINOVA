import { useState } from 'react';
import { Truck, Phone, Wallet, ArrowRight, History } from 'lucide-react';
import Drawer from '@/components/Drawer';
import PaymentDrawer from '@/components/PaymentDrawer';
import { useApp } from '@/store/AppContext';
import { formatINR, type Supplier } from '@/data/sampleData';

export default function Suppliers() {
  const { suppliers, recordSupplierPayment } = useApp();
  const [selected, setSelected] = useState<Supplier | null>(null);
  const [paying, setPaying] = useState<Supplier | null>(null);

  const totalPending = suppliers.reduce((s, x) => s + x.pending, 0);
  const withPending = suppliers.filter((x) => x.pending > 0).length;

  const closeAll = () => {
    setSelected(null);
    setPaying(null);
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center">
            <Truck size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Total Suppliers</p>
          <p className="text-2xl font-bold text-navy-900">{suppliers.length}</p>
        </div>
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Wallet size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Total Pending Payments</p>
          <p className="text-2xl font-bold text-navy-900">{formatINR(totalPending)}</p>
        </div>
        <div className="card p-5">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
            <History size={20} />
          </div>
          <p className="text-sm text-navy-400 mt-3">Suppliers to Pay</p>
          <p className="text-2xl font-bold text-navy-900">{withPending}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-navy-100">
          <h2 className="font-bold text-navy-900">All Suppliers</h2>
        </div>
        <div className="divide-y divide-navy-50">
          {suppliers.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-navy-50/50 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-sm font-bold shrink-0">
                {s.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900 truncate">{s.name}</p>
                <p className="text-xs text-navy-400 flex items-center gap-1 mt-0.5">
                  <Phone size={11} /> {s.phone}
                </p>
              </div>
              <div className="text-right shrink-0">
                {s.pending > 0 ? (
                  <span className="inline-block text-xs font-bold text-red-600 bg-red-50 rounded-full px-2.5 py-1">
                    {formatINR(s.pending)} to pay
                  </span>
                ) : (
                  <span className="inline-block text-xs font-semibold text-accent-700 bg-accent-50 rounded-full px-2.5 py-1">
                    Fully Paid
                  </span>
                )}
              </div>
              <ArrowRight size={16} className="text-navy-300 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <Drawer title={selected.name} onClose={closeAll}>
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl bg-navy-50 p-4">
              <div className="w-12 h-12 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center font-bold">
                {selected.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-navy-900">{selected.name}</p>
                <p className="text-xs text-navy-400">{selected.phone}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-navy-100 p-4">
              <p className="text-xs font-medium text-navy-400">Pending Payment</p>
              <p className="text-3xl font-extrabold text-navy-900 mt-1">
                {formatINR(selected.pending)}
              </p>
              {selected.pending > 0 && (
                <button
                  onClick={() => {
                    setPaying(selected);
                    setSelected(null);
                  }}
                  className="mt-4 w-full rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-semibold py-2.5 transition-colors"
                >
                  Pay Supplier
                </button>
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900 mb-3">Payment History</p>
              <div className="space-y-2">
                {selected.history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl bg-navy-50/60 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-navy-800">{h.description}</p>
                      <p className="text-[11px] text-navy-400 mt-0.5">
                        {new Date(h.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <p className={`text-sm font-bold ${h.status === 'pending' ? 'text-amber-600' : 'text-navy-700'}`}>
                      {formatINR(h.amount)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Drawer>
      )}

      {paying && (
        <PaymentDrawer
          title="Pay Supplier"
          subtitle={`To ${paying.name}`}
          maxAmount={paying.pending}
          onClose={closeAll}
          onSubmit={(amount) => {
            recordSupplierPayment(paying.id, amount, new Date().toISOString().slice(0, 10));
            closeAll();
          }}
        />
      )}
    </div>
  );
}
