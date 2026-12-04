CREATE TABLE public.savings_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  emoji text NOT NULL DEFAULT '🎯',
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  target numeric NOT NULL CHECK (target > 0 AND target <= 1000000000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.savings_goals TO authenticated;
GRANT ALL ON public.savings_goals TO service_role;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own select" ON public.savings_goals FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own insert" ON public.savings_goals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.savings_goals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own delete" ON public.savings_goals FOR DELETE TO authenticated USING (auth.uid() = user_id);

ALTER TABLE public.savings_decisions ADD COLUMN goal_id uuid REFERENCES public.savings_goals(id) ON DELETE SET NULL;
CREATE INDEX savings_decisions_goal_idx ON public.savings_decisions(goal_id);

CREATE OR REPLACE FUNCTION public.check_decision_goal_owner() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.goal_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.savings_goals g WHERE g.id = NEW.goal_id AND g.user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'goal does not belong to user';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER decision_goal_owner BEFORE INSERT OR UPDATE ON public.savings_decisions
FOR EACH ROW EXECUTE FUNCTION public.check_decision_goal_owner();