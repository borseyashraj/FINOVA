import type { Transaction } from '@/lib/accounting';

const dayOffset = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export interface SeedRow {
  tx_date: string;
  tx_time: string;
  description: string;
  category: string;
  type: 'income' | 'expense';
  payment_mode: 'cash' | 'upi' | 'bank' | 'credit';
  amount: number;
  party_name: string;
  party_key: string | null; // 'c1'.. or 's1'.. mapped at seed time
  affects_cash: boolean;
}

export const seedCustomers = [
  { key: 'c1', name: 'Rahul Sharma', phone: '+91 98765 43210' },
  { key: 'c2', name: 'Meena Enterprises', phone: '+91 87654 32109' },
  { key: 'c3', name: 'Ravi General Store', phone: '+91 99887 76655' },
  { key: 'c4', name: 'Kiran Book Depot', phone: '+91 91234 56789' },
];

export const seedSuppliers = [
  { key: 's1', name: 'Gupta Traders', phone: '+91 98200 34567' },
  { key: 's2', name: 'Shree Pack Mart', phone: '+91 87990 22334' },
  { key: 's3', name: 'Verma Properties', phone: '+91 90123 45670' },
];

export const seedTransactions: SeedRow[] = [
  { tx_date: dayOffset(0), tx_time: '09:15', description: 'Morning cash sales', category: 'Sales', type: 'income', payment_mode: 'cash', amount: 3200, party_name: 'Walk-in Customer', party_key: null, affects_cash: true },
  { tx_date: dayOffset(0), tx_time: '11:30', description: 'UPI sale of goods', category: 'Sales', type: 'income', payment_mode: 'upi', amount: 2000, party_name: 'Walk-in Customer', party_key: null, affects_cash: true },
  { tx_date: dayOffset(0), tx_time: '12:00', description: 'Payment received from customer', category: 'Payment Received', type: 'income', payment_mode: 'upi', amount: 500, party_name: 'Rahul Sharma', party_key: 'c1', affects_cash: true },
  { tx_date: dayOffset(-1), tx_time: '16:45', description: 'Hardware items sold on credit', category: 'Sales', type: 'income', payment_mode: 'credit', amount: 5400, party_name: 'Meena Enterprises', party_key: 'c2', affects_cash: false },
  { tx_date: dayOffset(-1), tx_time: '18:20', description: 'Electricity bill paid', category: 'Utilities', type: 'expense', payment_mode: 'upi', amount: 1250, party_name: 'MSEB', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-2), tx_time: '10:00', description: 'Groceries restocked on credit', category: 'Purchase', type: 'expense', payment_mode: 'credit', amount: 11500, party_name: 'Gupta Traders', party_key: 's1', affects_cash: false },
  { tx_date: dayOffset(-2), tx_time: '14:30', description: 'Bank transfer from customer', category: 'Payment Received', type: 'income', payment_mode: 'bank', amount: 7500, party_name: 'Kiran Book Depot', party_key: 'c4', affects_cash: true },
  { tx_date: dayOffset(-3), tx_time: '11:00', description: 'Auto fare for deliveries', category: 'Transport', type: 'expense', payment_mode: 'cash', amount: 180, party_name: 'Local Transport', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-4), tx_time: '09:00', description: 'Bulk order sold on credit', category: 'Sales', type: 'income', payment_mode: 'credit', amount: 12800, party_name: 'Ravi General Store', party_key: 'c3', affects_cash: false },
  { tx_date: dayOffset(-5), tx_time: '17:15', description: 'Repair service income', category: 'Service Income', type: 'income', payment_mode: 'cash', amount: 2800, party_name: 'Anil Kumar', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-6), tx_time: '12:45', description: 'Packing material bought', category: 'Supplies', type: 'expense', payment_mode: 'cash', amount: 900, party_name: 'Shree Pack Mart', party_key: 's2', affects_cash: true },
  { tx_date: dayOffset(-8), tx_time: '10:30', description: 'Shop rent paid', category: 'Rent', type: 'expense', payment_mode: 'bank', amount: 15000, party_name: 'Verma Properties', party_key: 's3', affects_cash: true },
  { tx_date: dayOffset(-9), tx_time: '15:00', description: 'Part payment received', category: 'Payment Received', type: 'income', payment_mode: 'cash', amount: 3000, party_name: 'Meena Enterprises', party_key: 'c2', affects_cash: true },
  { tx_date: dayOffset(-10), tx_time: '13:20', description: 'Weekly market stall sales', category: 'Sales', type: 'income', payment_mode: 'cash', amount: 8900, party_name: 'Walk-in Customer', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-12), tx_time: '11:10', description: 'Staff salary paid', category: 'Salaries', type: 'expense', payment_mode: 'cash', amount: 9000, party_name: 'Helper Staff', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-14), tx_time: '16:00', description: 'Diesel for delivery van', category: 'Transport', type: 'expense', payment_mode: 'upi', amount: 1600, party_name: 'HP Petrol Pump', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-18), tx_time: '12:00', description: 'Festival season sales', category: 'Sales', type: 'income', payment_mode: 'cash', amount: 21500, party_name: 'Walk-in Customer', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-21), tx_time: '10:45', description: 'Printed shop flyers', category: 'Marketing', type: 'expense', payment_mode: 'cash', amount: 750, party_name: 'Bright Prints', party_key: null, affects_cash: true },
  { tx_date: dayOffset(-25), tx_time: '14:10', description: 'Rice and wheat stock bought', category: 'Purchase', type: 'expense', payment_mode: 'bank', amount: 18200, party_name: 'Gupta Traders', party_key: 's1', affects_cash: true },
  { tx_date: dayOffset(-28), tx_time: '09:30', description: 'Internet and phone bill', category: 'Utilities', type: 'expense', payment_mode: 'upi', amount: 999, party_name: 'Jio Fiber', party_key: null, affects_cash: true },
];

export function mapSeedTransactions(
  keyToId: Record<string, string>,
): Omit<Transaction, 'id'>[] {
  return seedTransactions.map((s) => ({
    tx_date: s.tx_date,
    tx_time: s.tx_time,
    description: s.description,
    category: s.category,
    type: s.type,
    payment_mode: s.payment_mode,
    amount: s.amount,
    party_name: s.party_name,
    party_id: s.party_key ? (keyToId[s.party_key] ?? null) : null,
    affects_cash: s.affects_cash,
  }));
}
