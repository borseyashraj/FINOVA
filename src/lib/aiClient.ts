import { supabase } from '@/lib/supabaseClient';

export interface ParsedTx {
  type: 'income' | 'expense' | null;
  amount: number | null;
  category: string;
  payment_mode: 'cash' | 'upi' | 'bank' | 'credit' | null;
  party_name: string;
  description: string;
  tx_date: string | null;
  needs_clarification: string | null;
}

export interface InsightContext {
  language: string;
  openingBalance: number;
  availableCash: number;
  receivables: number;
  payables: number;
  incomeToday: number;
  expenseToday: number;
  incomeThisWeek: number;
  expenseThisWeek: number;
  incomeLastWeek: number;
  expenseLastWeek: number;
  incomeThisMonth: number;
  expenseThisMonth: number;
  incomeLastMonth: number;
  expenseLastMonth: number;
  topExpenseCategories: { category: string; total: number }[];
  topDebtors: { name: string; amount: number }[];
  topCreditors: { name: string; amount: number }[];
  recentPaymentsFromCustomers: number;
}

/**
 * Calls the ai-accountant edge function. The user's Supabase access token
 * is forwarded so the server can identify the caller; the Gemini key never
 * reaches the browser.
 */
async function callAi<T>(body: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('auth');
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('auth');

  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-accountant`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: undefined }));
    throw new Error(errBody.error || `AI request failed (${res.status})`);
  }
  const data = await res.json();
  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String(data.error));
  }
  return data as T;
}

export function parseTransaction(text: string, language: string): Promise<ParsedTx> {
  return callAi<ParsedTx>({ action: 'parse', text, language });
}

export function askInsight(question: string, context: InsightContext): Promise<{ reply: string }> {
  return callAi<{ reply: string }>({ action: 'insight', question, context });
}
