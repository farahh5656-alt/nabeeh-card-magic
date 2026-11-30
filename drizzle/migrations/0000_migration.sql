CREATE TABLE public.financial_profiles (
  user_id uuid PRIMARY KEY,
  current_balance numeric(14,2),
  currency text NOT NULL DEFAULT 'SAR',
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT balance_nonneg CHECK (current_balance IS NULL OR (current_balance >= 0 AND current_balance <= 1000000000)),
  CONSTRAINT currency_sar CHECK (currency = 'SAR')
);
GRANT SELECT, INSERT, UPDATE ON public.financial_profiles TO authenticated;
GRANT ALL ON public.financial_profiles TO service_role;
ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.financial_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own insert" ON public.financial_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.financial_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);