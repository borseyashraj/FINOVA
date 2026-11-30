import { corsHeaders } from '../_shared/cors.ts';

type ParsedTx = {
  type: 'income' | 'expense' | null;
  amount: number | null;
  category: string;
  payment_mode: 'cash' | 'upi' | 'bank' | 'credit' | null;
  party_name: string;
  description: string;
  tx_date: string | null; // YYYY-MM-DD or null for today
  needs_clarification: string | null;
};

const GEMINI_MODEL = 'gemini-2.0-flash';

const todayISO = () => new Date().toISOString().slice(0, 10);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Not signed in.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { action } = await req.json().catch(() => ({ action: undefined }));
    if (action === 'parse') return await handleParse(req);
    if (action === 'insight') return await handleInsight(req);
    return new Response(JSON.stringify({ error: 'Unknown action.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Server error.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});

async function gemini(body: unknown): Promise<string> {
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) throw new Error('GEMINI_API_KEY is not configured.');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Gemini error ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('');
  if (!text) throw new Error('Gemini returned no content.');
  return text;
}

function jsonText(raw: string): string {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const start = trimmed.search(/[[{]/);
  const end = Math.max(trimmed.lastIndexOf('}'), trimmed.lastIndexOf(']'));
  return start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
}

const CATEGORIES = [
  'Sales',
  'Service Income',
  'Other Income',
  'Payment Received',
  'Purchase',
  'Rent',
  'Salaries',
  'Transport',
  'Utilities',
  'Marketing',
  'Supplies',
  'Other Expense',
  'Supplier Payment',
];

async function handleParse(req: Request): Promise<Response> {
  const { text, language } = await req.json();
  if (typeof text !== 'string' || !text.trim()) {
    return new Response(JSON.stringify({ error: 'Nothing to interpret.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const prompt = `You are the transaction parser of FINOVA, a bookkeeping app for Indian shopkeepers. The user speaks naturally in English, Hindi, Marathi, or Hinglish. Convert what they said into ONE financial transaction.

Today's date is ${todayISO()}.

Possible values:
- type: "income" or "expense" (or null if you cannot tell)
- amount: a positive number (or null if the user did not state an amount — NEVER guess)
- category: one of ${JSON.stringify(CATEGORIES)}
- payment_mode: "cash", "upi", "bank", or "credit" (or null if unclear). "udhaar" or "loan given/taken" means credit. "becha/bikri/sold in cash" means cash.
- party_name: the customer or supplier name mentioned, or "" if none
- description: a short English description of the entry (max 60 chars)
- tx_date: if the user names a day like "yesterday" or "kal", compute it as YYYY-MM-DD; otherwise null for today
- needs_clarification: when amount or type is missing/unclear, a SHORT question (max 90 chars) in the user's language asking for the missing piece; otherwise null

User's language: ${language ?? 'English'}.
User said: "${text}"

Reply with ONLY a JSON object with exactly those keys.`;

  const raw = await gemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 400 },
  });

  let parsed: ParsedTx;
  try {
    parsed = JSON.parse(jsonText(raw));
  } catch {
    return new Response(
      JSON.stringify({ error: 'Could not understand that. Please try rephrasing.' }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }

  // Server-side guardrails: the AI must never invent numbers or categories.
  if (parsed.type !== 'income' && parsed.type !== 'expense') parsed.type = null;
  if (parsed.amount !== null && (!Number.isFinite(parsed.amount) || parsed.amount <= 0)) {
    parsed.amount = null;
  }
  if (!CATEGORIES.includes(parsed.category)) parsed.category = parsed.type === 'expense' ? 'Other Expense' : 'Other Income';
  if (!['cash', 'upi', 'bank', 'credit'].includes(parsed.payment_mode ?? '')) parsed.payment_mode = null;

  return new Response(JSON.stringify(parsed), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

interface InsightContext {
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

async function handleInsight(req: Request): Promise<Response> {
  const { question, context } = await req.json();
  if (typeof question !== 'string' || !question.trim() || !context) {
    return new Response(JSON.stringify({ error: 'Missing question or data.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const ctx = context as InsightContext;
  const fmt = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const lines = [
    `business: ${ctx.language}`,
    `available cash: ${fmt(ctx.availableCash)} (opening ${fmt(ctx.openingBalance)})`,
    `receivables owed TO the business: ${fmt(ctx.receivables)}`,
    `payables the business OWES: ${fmt(ctx.payables)}`,
    `today: income ${fmt(ctx.incomeToday)}, expenses ${fmt(ctx.expenseToday)}`,
    `this week: income ${fmt(ctx.incomeThisWeek)}, expenses ${fmt(ctx.expenseThisWeek)}`,
    `last week: income ${fmt(ctx.incomeLastWeek)}, expenses ${fmt(ctx.expenseLastWeek)}`,
    `this month: income ${fmt(ctx.incomeThisMonth)}, expenses ${fmt(ctx.expenseThisMonth)}`,
    `last month: income ${fmt(ctx.incomeLastMonth)}, expenses ${fmt(ctx.expenseLastMonth)}`,
    `customer payments received this week: ${fmt(ctx.recentPaymentsFromCustomers)}`,
    `top expense categories this month: ${ctx.topExpenseCategories.map((c) => `${c.category} ${fmt(c.total)}`).join(', ') || 'none'}`,
    `customers owing money: ${ctx.topDebtors.map((c) => `${c.name} ${fmt(c.amount)}`).join(', ') || 'none'}`,
    `suppliers owed money: ${ctx.topCreditors.map((c) => `${c.name} ${fmt(c.amount)}`).join(', ') || 'none'}`,
  ];

  const prompt = `You are FINOVA's accountant. Answer the user's question using ONLY the financial summary below. Never invent numbers. Cash movement is not profit — if the user asks about profit, use income minus expenses, never cash flow. Be concise (max 3 short sentences). Reply in this language: ${ctx.language}.

FINANCIAL SUMMARY (all amounts in INR):
${lines.join('\n')}

User's question: "${question}"`;

  const reply = await gemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 300 },
  });

  return new Response(JSON.stringify({ reply: reply.trim() }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
