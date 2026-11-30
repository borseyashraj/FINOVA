export type TxType = 'income' | 'expense';
export type PaymentMode = 'cash' | 'upi' | 'bank' | 'credit';

export const INCOME_CATEGORIES = [
  'Sales',
  'Service Income',
  'Other Income',
] as const;

export const EXPENSE_CATEGORIES = [
  'Purchase',
  'Rent',
  'Salaries',
  'Transport',
  'Utilities',
  'Marketing',
  'Supplies',
  'Other Expense',
] as const;

export interface Transaction {
  id: string;
  tx_date: string; // YYYY-MM-DD
  tx_time: string; // HH:MM
  description: string;
  category: string;
  type: TxType;
  payment_mode: PaymentMode;
  amount: number;
  party_name: string;
  party_id: string | null;
  affects_cash: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
}

export interface BusinessSettings {
  businessName: string;
  ownerName: string;
  language: string;
  currency: string;
  email: string;
  phone: string;
  openingBalance: number;
}

export const formatINR = (n: number) =>
  (n < 0 ? '-₹' : '₹') + Math.abs(n).toLocaleString('en-IN');

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const nowTime = () =>
  new Date().toTimeString().slice(0, 5);

/** Credit mode never moves cash; cash/UPI/bank do. */
export const modeAffectsCash = (mode: PaymentMode) => mode !== 'credit';

/**
 * Accounting engine — the single source of truth for every calculation.
 * All screens derive numbers from these functions, so an add/edit/delete
 * anywhere automatically refreshes dashboard, ledgers, and charts.
 */
export interface CashBreakdown {
  opening: number;
  cashIn: number;
  cashOut: number;
  available: number;
}

export function computeCash(
  openingBalance: number,
  transactions: Transaction[],
): CashBreakdown {
  let cashIn = 0;
  let cashOut = 0;
  for (const t of transactions) {
    if (!t.affects_cash) continue; // credit entries never move cash
    if (t.type === 'income') cashIn += t.amount;
    else cashOut += t.amount;
  }
  return {
    opening: openingBalance,
    cashIn,
    cashOut,
    available: openingBalance + cashIn - cashOut,
  };
}

/** Sales + service income only — customer payments are receipts, not income. */
export function computeIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'income' && t.category !== 'Payment Received')
    .reduce((s, t) => s + t.amount, 0);
}

/** Purchases + expenses only — supplier payments are settlements, not expenses. */
export function computeExpense(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'expense' && t.category !== 'Supplier Payment')
    .reduce((s, t) => s + t.amount, 0);
}

export function computeReceivables(transactions: Transaction[]): number {
  return transactions.reduce((s, t) => {
    if (t.type !== 'income') return s;
    if (t.payment_mode === 'credit') return s + t.amount;
    if (t.category === 'Payment Received') return s - t.amount;
    return s;
  }, 0);
}

export function computePayables(transactions: Transaction[]): number {
  return transactions.reduce((s, t) => {
    if (t.type !== 'expense') return s;
    if (t.payment_mode === 'credit') return s + t.amount;
    if (t.category === 'Supplier Payment') return s - t.amount;
    return s;
  }, 0);
}

export function customerBalance(
  customer: Customer,
  transactions: Transaction[],
): number {
  return computeReceivables(
    transactions.filter((t) => t.party_id === customer.id),
  );
}

export function supplierBalance(
  supplier: Supplier,
  transactions: Transaction[],
): number {
  return computePayables(
    transactions.filter((t) => t.party_id === supplier.id),
  );
}
