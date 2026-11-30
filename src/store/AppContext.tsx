import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import {
  type Transaction,
  type Customer,
  type Supplier,
  type BusinessSettings,
  type PaymentMode,
  modeAffectsCash,
} from '@/lib/accounting';
import {
  seedCustomers,
  seedSuppliers,
  mapSeedTransactions,
} from '@/data/seedData';

export type DataMode = 'supabase' | 'local';

export interface NewTx {
  tx_date: string;
  tx_time: string;
  description: string;
  category: string;
  type: 'income' | 'expense';
  payment_mode: PaymentMode;
  amount: number;
  party_name: string;
  party_id: string | null;
}

interface PartyInput {
  name: string;
  phone: string;
}

interface AppContextValue {
  mode: DataMode;
  session: Session | null;
  authLoading: boolean;
  transactions: Transaction[];
  customers: Customer[];
  suppliers: Supplier[];
  settings: BusinessSettings;
  loading: boolean;
  addTransaction: (tx: NewTx) => Promise<string | null>;
  updateTransaction: (id: string, patch: Partial<NewTx>) => Promise<string | null>;
  deleteTransaction: (id: string) => Promise<string | null>;
  addCustomer: (c: PartyInput) => Promise<string | null>;
  updateCustomer: (id: string, patch: Partial<PartyInput>) => Promise<string | null>;
  deleteCustomer: (id: string) => Promise<string | null>;
  addSupplier: (s: PartyInput) => Promise<string | null>;
  updateSupplier: (id: string, patch: Partial<PartyInput>) => Promise<string | null>;
  deleteSupplier: (id: string) => Promise<string | null>;
  updateSettings: (patch: Partial<BusinessSettings>) => Promise<string | null>;
  seedSampleData: () => Promise<string | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

const defaultSettings: BusinessSettings = {
  businessName: 'My Business',
  ownerName: 'Owner',
  language: 'English',
  currency: 'INR (₹)',
  email: '',
  phone: '',
  openingBalance: 0,
};

const LS_KEY = 'finova-local-v1';

interface LocalStore {
  transactions: Transaction[];
  customers: Customer[];
  suppliers: Supplier[];
  settings: BusinessSettings;
}

function emptyLocal(): LocalStore {
  return { transactions: [], customers: [], suppliers: [], settings: defaultSettings };
}

function loadLocal(): LocalStore {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return { ...emptyLocal(), ...JSON.parse(raw) };
  } catch {
    // corrupted storage — start fresh
  }
  return emptyLocal();
}

function saveLocal(store: LocalStore) {
  localStorage.setItem(LS_KEY, JSON.stringify(store));
}

const txToRow = (tx: NewTx) => ({
  tx_date: tx.tx_date,
  tx_time: tx.tx_time,
  description: tx.description,
  category: tx.category,
  type: tx.type,
  payment_mode: tx.payment_mode,
  amount: tx.amount,
  party_name: tx.party_name,
  party_id: tx.party_id,
  affects_cash: modeAffectsCash(tx.payment_mode),
});

export function AppProvider({ children }: { children: ReactNode }) {
  const mode: DataMode = isSupabaseConfigured ? 'supabase' : 'local';

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(mode === 'supabase');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [settings, setSettings] = useState<BusinessSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const seededFor = useRef<string | null>(null);

  // Local mode: load persisted books once.
  useEffect(() => {
    if (mode !== 'local') return;
    const store = loadLocal();
    setTransactions(store.transactions);
    setCustomers(store.customers);
    setSuppliers(store.suppliers);
    setSettings(store.settings);
  }, [mode]);

  // Supabase: track session.
  useEffect(() => {
    if (mode !== 'supabase' || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
    });
    return () => sub.subscription.unsubscribe();
  }, [mode]);

  const userId = session?.user?.id ?? null;
  const userEmail = session?.user?.email ?? '';

  // Supabase: load the signed-in user's books.
  useEffect(() => {
    if (mode !== 'supabase' || !supabase) return;
    if (!userId) {
      setTransactions([]);
      setCustomers([]);
      setSuppliers([]);
      setSettings(defaultSettings);
      return;
    }

    let cancelled = false;
    setLoading(true);

    (async () => {
      const [txRes, custRes, supRes, profRes] = await Promise.all([
        supabase!.from('transactions').select('*').order('tx_date', { ascending: false }),
        supabase!.from('customers').select('*').order('created_at'),
        supabase!.from('suppliers').select('*').order('created_at'),
        supabase!.from('profiles').select('*').maybeSingle(),
      ]);

      if (cancelled) return;

      if (txRes.error) console.error('transactions:', txRes.error.message);
      if (custRes.error) console.error('customers:', custRes.error.message);
      if (supRes.error) console.error('suppliers:', supRes.error.message);
      if (profRes.error) console.error('profile:', profRes.error.message);

      if (!txRes.error && txRes.data) setTransactions(txRes.data);
      if (!custRes.error && custRes.data) setCustomers(custRes.data);
      if (!supRes.error && supRes.data) setSuppliers(supRes.data);
      if (!profRes.error && profRes.data) {
        const p = profRes.data;
        setSettings({
          businessName: p.business_name,
          ownerName: p.owner_name,
          language: p.language,
          currency: p.currency,
          email: p.email,
          phone: p.phone,
          openingBalance: Number(p.opening_balance),
        });
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, mode]);

  const withLocal = (fn: (store: LocalStore) => LocalStore) => {
    const next = fn(loadLocal());
    saveLocal(next);
    setTransactions(next.transactions);
    setCustomers(next.customers);
    setSuppliers(next.suppliers);
    setSettings(next.settings);
  };

  const applyCustomerPatch = (id: string, patch: Partial<PartyInput>) =>
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const applySupplierPatch = (id: string, patch: Partial<PartyInput>) =>
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const api = useMemo<AppContextValue>(() => ({
    mode,
    session,
    authLoading,
    transactions,
    customers,
    suppliers,
    settings,
    loading,

    async addTransaction(tx) {
      if (mode === 'supabase' && supabase) {
        const { data, error } = await supabase
          .from('transactions')
          .insert(txToRow(tx))
          .select()
          .single();
        if (error) return error.message;
        setTransactions((prev) => [data, ...prev]);
        return null;
      }
      withLocal((store) => ({
        ...store,
        transactions: [{ ...txToRow(tx), id: crypto.randomUUID() }, ...store.transactions],
      }));
      return null;
    },

    async updateTransaction(id, patch) {
      const patchRow = {
        ...('tx_date' in patch && { tx_date: patch.tx_date }),
        ...('tx_time' in patch && { tx_time: patch.tx_time }),
        ...('description' in patch && { description: patch.description }),
        ...('category' in patch && { category: patch.category }),
        ...('type' in patch && { type: patch.type }),
        ...('amount' in patch && { amount: patch.amount }),
        ...('party_name' in patch && { party_name: patch.party_name }),
        ...('party_id' in patch && { party_id: patch.party_id }),
        ...(patch.payment_mode && {
          payment_mode: patch.payment_mode,
          affects_cash: modeAffectsCash(patch.payment_mode),
        }),
      };
      if (mode === 'supabase' && supabase) {
        const { data, error } = await supabase
          .from('transactions')
          .update(patchRow)
          .eq('id', id)
          .select()
          .single();
        if (error) return error.message;
        setTransactions((prev) => prev.map((t) => (t.id === id ? data : t)));
        return null;
      }
      withLocal((store) => ({
        ...store,
        transactions: store.transactions.map((t) =>
          t.id === id ? { ...t, ...patchRow } : t,
        ),
      }));
      return null;
    },

    async deleteTransaction(id) {
      if (mode === 'supabase' && supabase) {
        const { error } = await supabase.from('transactions').delete().eq('id', id);
        if (error) return error.message;
        setTransactions((prev) => prev.filter((t) => t.id !== id));
        return null;
      }
      withLocal((store) => ({
        ...store,
        transactions: store.transactions.filter((t) => t.id !== id),
      }));
      return null;
    },

    async addCustomer(c) {
      if (mode === 'supabase' && supabase) {
        const { data, error } = await supabase.from('customers').insert(c).select().single();
        if (error) return error.message;
        setCustomers((prev) => [...prev, data]);
        return null;
      }
      withLocal((store) => ({
        ...store,
        customers: [...store.customers, { ...c, id: crypto.randomUUID() }],
      }));
      return null;
    },

    async updateCustomer(id, patch) {
      if (mode === 'supabase' && supabase) {
        const { error } = await supabase.from('customers').update(patch).eq('id', id);
        if (error) return error.message;
      }
      applyCustomerPatch(id, patch);
      return null;
    },

    async deleteCustomer(id) {
      if (mode === 'supabase' && supabase) {
        const { error } = await supabase.from('customers').delete().eq('id', id);
        if (error) return error.message;
      }
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      if (mode === 'local') {
        withLocal((store) => ({
          ...store,
          customers: store.customers.filter((c) => c.id !== id),
        }));
      }
      return null;
    },

    async addSupplier(s) {
      if (mode === 'supabase' && supabase) {
        const { data, error } = await supabase.from('suppliers').insert(s).select().single();
        if (error) return error.message;
        setSuppliers((prev) => [...prev, data]);
        return null;
      }
      withLocal((store) => ({
        ...store,
        suppliers: [...store.suppliers, { ...s, id: crypto.randomUUID() }],
      }));
      return null;
    },

    async updateSupplier(id, patch) {
      if (mode === 'supabase' && supabase) {
        const { error } = await supabase.from('suppliers').update(patch).eq('id', id);
        if (error) return error.message;
      }
      applySupplierPatch(id, patch);
      return null;
    },

    async deleteSupplier(id) {
      if (mode === 'supabase' && supabase) {
        const { error } = await supabase.from('suppliers').delete().eq('id', id);
        if (error) return error.message;
      }
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
      if (mode === 'local') {
        withLocal((store) => ({
          ...store,
          suppliers: store.suppliers.filter((s) => s.id !== id),
        }));
      }
      return null;
    },

    async updateSettings(patch) {
      const prev = settings;
      const next = { ...prev, ...patch };
      setSettings(next);
      if (mode === 'supabase' && supabase && userId) {
        const row: Record<string, unknown> = { id: userId };
        if (patch.businessName !== undefined) row.business_name = patch.businessName;
        if (patch.ownerName !== undefined) row.owner_name = patch.ownerName;
        if (patch.language !== undefined) row.language = patch.language;
        if (patch.currency !== undefined) row.currency = patch.currency;
        if (patch.email !== undefined) row.email = patch.email;
        if (patch.phone !== undefined) row.phone = patch.phone;
        if (patch.openingBalance !== undefined) row.opening_balance = patch.openingBalance;
        const { error } = await supabase.from('profiles').upsert(row);
        if (error) {
          setSettings(prev);
          return error.message;
        }
      } else if (mode === 'local') {
        withLocal((store) => ({ ...store, settings: next }));
      }
      return null;
    },

    async seedSampleData() {
      if (mode === 'supabase' && supabase && userId) {
        if (seededFor.current === userId) return null;
        seededFor.current = userId;

        const custIns = await supabase
          .from('customers')
          .insert(seedCustomers.map(({ key: _k, ...c }) => c))
          .select();
        if (custIns.error) return custIns.error.message;

        const supIns = await supabase
          .from('suppliers')
          .insert(seedSuppliers.map(({ key: _k, ...s }) => s))
          .select();
        if (supIns.error) return supIns.error.message;

        const keyToId: Record<string, string> = {};
        seedCustomers.forEach((c, i) => {
          keyToId[c.key] = custIns.data![i].id;
        });
        seedSuppliers.forEach((s, i) => {
          keyToId[s.key] = supIns.data![i].id;
        });

        const txIns = await supabase
          .from('transactions')
          .insert(mapSeedTransactions(keyToId));
        if (txIns.error) return txIns.error.message;

        const profIns = await supabase
          .from('profiles')
          .upsert({ id: userId, email: userEmail, opening_balance: 10000 });
        if (profIns.error) return profIns.error.message;

        const [txRes, custRes, supRes] = await Promise.all([
          supabase.from('transactions').select('*').order('tx_date', { ascending: false }),
          supabase.from('customers').select('*').order('created_at'),
          supabase.from('suppliers').select('*').order('created_at'),
        ]);
        if (!txRes.error && txRes.data) setTransactions(txRes.data);
        if (!custRes.error && custRes.data) setCustomers(custRes.data);
        if (!supRes.error && supRes.data) setSuppliers(supRes.data);
        setSettings((prev) => ({ ...prev, openingBalance: 10000, email: userEmail }));
        return null;
      }

      // Local mode seeding
      withLocal((store) => {
        const customers = seedCustomers.map(({ key, ...c }) => ({ ...c, id: `local-${key}` }));
        const suppliers = seedSuppliers.map(({ key, ...s }) => ({ ...s, id: `local-${key}` }));
        const keyToId: Record<string, string> = {};
        seedCustomers.forEach((c) => (keyToId[c.key] = `local-${c.key}`));
        seedSuppliers.forEach((s) => (keyToId[s.key] = `local-${s.key}`));
        return {
          customers,
          suppliers,
          settings: { ...store.settings, openingBalance: 10000 },
          transactions: mapSeedTransactions(keyToId).map((t) => ({
            ...t,
            id: crypto.randomUUID(),
          })),
        };
      });
      return null;
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mode, session, authLoading, transactions, customers, suppliers, settings, loading, userId, userEmail]);

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
