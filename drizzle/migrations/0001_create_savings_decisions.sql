CREATE TABLE public.savings_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 500),
  amount numeric NOT NULL CHECK (amount > 0 AND amount <= 1000000000),
  decided_on date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.savings_decisions (user_id, decided_on DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.savings_decisions TO authenticated;
GRANT ALL ON public.savings_decisions TO service_role;
ALTER TABLE public.savings_decisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.savings_decisions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own insert" ON public.savings_decisions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.savings_decisions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own delete" ON public.savings_decisions FOR DELETE TO authenticated USING (auth.uid() = user_id);