/*
# Create FINOVA core tables

1. New Tables
- `profiles` — one row per user, holding business settings and opening balance.
  - `id` (uuid, PK, references auth.users, cascades on delete)
  - `business_name`, `owner_name`, `language`, `currency`, `email`, `phone` (text)
  - `opening_balance` (numeric, defaults 0) — starting cash used by the accounting engine
  - `created_at` (timestamptz)
- `customers` — user's customers.
  - `id` (uuid, PK), `user_id` (uuid, NOT NULL, defaults to auth.uid(), FK to auth.users cascade)
  - `name`, `phone` (text), `created_at`
- `suppliers` — user's suppliers. Same shape as customers.
- `transactions` — every financial record.
  - `id` (uuid, PK), `user_id` (uuid, NOT NULL, defaults to auth.uid(), FK to auth.users cascade)
  - `tx_date` (date), `tx_time` (text), `description` (text), `category` (text),
    `type` (text: 'income' | 'expense'), `payment_mode` (text: 'cash' | 'upi' | 'bank' | 'credit'),
    `amount` (numeric), `party_name` (text, optional), `party_id` (uuid, nullable)
    `affects_cash` (boolean) — true when money actually moved, false for pure credit entries
  - `created_at`

2. Modified Tables
- None (no existing app tables).

3. Security
- RLS enabled on all four tables.
- Owner-scoped CRUD policies for `authenticated` using `auth.uid() = user_id`
  (profiles use `auth.uid() = id`). No anon access anywhere.
- Grants: SELECT/INSERT/UPDATE/DELETE to `authenticated` only; service_role grant
  for the AI edge function, which reads transactions server-side.
- No anon policies: this app requires sign-in.

4. Notes
- `affects_cash` is the accounting distinction: cash/UPI/bank entries move cash;
  credit entries create a receivable or payable without touching cash.
- Outstanding balances are never stored — they are always recomputed from
  transactions so edits and deletes stay consistent.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL DEFAULT 'My Business',
  owner_name text NOT NULL DEFAULT 'Owner',
  language text NOT NULL DEFAULT 'English',
  currency text NOT NULL DEFAULT 'INR (₹)',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  opening_balance numeric NOT NULL DEFAULT 0 CHECK (opening_balance >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  tx_date date NOT NULL DEFAULT CURRENT_DATE,
  tx_time text NOT NULL DEFAULT to_char(now(), 'HH24:MI'),
  description text NOT NULL,
  category text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  payment_mode text NOT NULL DEFAULT 'cash' CHECK (payment_mode IN ('cash', 'upi', 'bank', 'credit')),
  amount numeric NOT NULL CHECK (amount > 0),
  party_name text NOT NULL DEFAULT '',
  party_id uuid,
  affects_cash boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions (user_id, tx_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_party ON transactions (user_id, party_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, customers, suppliers, transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, customers, suppliers, transactions TO service_role;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "customers_select_own" ON customers;
CREATE POLICY "customers_select_own" ON customers FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "customers_insert_own" ON customers;
CREATE POLICY "customers_insert_own" ON customers FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "customers_update_own" ON customers;
CREATE POLICY "customers_update_own" ON customers FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "customers_delete_own" ON customers;
CREATE POLICY "customers_delete_own" ON customers FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "suppliers_select_own" ON suppliers;
CREATE POLICY "suppliers_select_own" ON suppliers FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "suppliers_insert_own" ON suppliers;
CREATE POLICY "suppliers_insert_own" ON suppliers FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "suppliers_update_own" ON suppliers;
CREATE POLICY "suppliers_update_own" ON suppliers FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "suppliers_delete_own" ON suppliers;
CREATE POLICY "suppliers_delete_own" ON suppliers FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_select_own" ON transactions;
CREATE POLICY "transactions_select_own" ON transactions FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_insert_own" ON transactions;
CREATE POLICY "transactions_insert_own" ON transactions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_update_own" ON transactions;
CREATE POLICY "transactions_update_own" ON transactions FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_delete_own" ON transactions;
CREATE POLICY "transactions_delete_own" ON transactions FOR DELETE
TO authenticated USING (auth.uid() = user_id);
