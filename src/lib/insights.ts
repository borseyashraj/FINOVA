import {
  computeCash,
  computeIncome,
  computeExpense,
  computeReceivables,
  computePayables,
  type Customer,
  type Supplier,
  type Transaction,
} from '@/lib/accounting';
import { langName, type Lang } from '@/lib/i18n';
import type { InsightContext } from '@/lib/aiClient';

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

function inRange(tx: Transaction, start: Date, end: Date) {
  const t = new Date(tx.tx_date + 'T00:00:00').getTime();
  return t >= start.getTime() && t <= end.getTime();
}

function sum(txs: Transaction[], type: 'income' | 'expense') {
  return txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}

export function buildInsightContext(
  language: Lang,
  transactions: Transaction[],
  customers: Customer[],
  suppliers: Supplier[],
  openingBalance: number,
): InsightContext {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);
  const lastWeekStart = new Date(weekStart);
  lastWeekStart.setDate(weekStart.getDate() - 7);
  const lastWeekEnd = new Date(weekStart);
  lastWeekEnd.setDate(weekStart.getDate() - 1);

  const monthStart = new Date(today);
  monthStart.setDate(today.getDate() - 29);
  const lastMonthStart = new Date(monthStart);
  lastMonthStart.setDate(monthStart.getDate() - 30);
  const lastMonthEnd = new Date(monthStart);
  lastMonthEnd.setDate(monthStart.getDate() - 1);

  const todayTxs = transactions.filter((t) => t.tx_date === dayKey(today));
  const weekTxs = transactions.filter((t) => inRange(t, weekStart, today));
  const lastWeekTxs = transactions.filter((t) => inRange(t, lastWeekStart, lastWeekEnd));
  const monthTxs = transactions.filter((t) => inRange(t, monthStart, today));
  const lastMonthTxs = transactions.filter((t) => inRange(t, lastMonthStart, lastMonthEnd));

  const catTotals = new Map<string, number>();
  for (const t of monthTxs) {
    if (t.type !== 'expense' || t.category === 'Supplier Payment') continue;
    catTotals.set(t.category, (catTotals.get(t.category) ?? 0) + t.amount);
  }
  const topExpenseCategories = [...catTotals.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const debtorTotals = new Map<string, number>();
  for (const c of customers) {
    const bal = computeReceivables(transactions.filter((t) => t.party_id === c.id));
    if (bal > 0) debtorTotals.set(c.name, bal);
  }
  const topDebtors = [...debtorTotals.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const creditorTotals = new Map<string, number>();
  for (const s of suppliers) {
    const bal = computePayables(transactions.filter((t) => t.party_id === s.id));
    if (bal > 0) creditorTotals.set(s.name, bal);
  }
  const topCreditors = [...creditorTotals.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const { available } = computeCash(openingBalance, transactions);

  return {
    language: langName[language],
    openingBalance,
    availableCash: available,
    receivables: computeReceivables(transactions),
    payables: computePayables(transactions),
    incomeToday: sum(todayTxs, 'income'),
    expenseToday: sum(todayTxs, 'expense'),
    incomeThisWeek: computeIncome(weekTxs),
    expenseThisWeek: computeExpense(weekTxs),
    incomeLastWeek: computeIncome(lastWeekTxs),
    expenseLastWeek: computeExpense(lastWeekTxs),
    incomeThisMonth: computeIncome(monthTxs),
    expenseThisMonth: computeExpense(monthTxs),
    incomeLastMonth: computeIncome(lastMonthTxs),
    expenseLastMonth: computeExpense(lastMonthTxs),
    topExpenseCategories,
    topDebtors,
    topCreditors,
    recentPaymentsFromCustomers: weekTxs
      .filter((t) => t.category === 'Payment Received')
      .reduce((s, t) => s + t.amount, 0),
  };
}
