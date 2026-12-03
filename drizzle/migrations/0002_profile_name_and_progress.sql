ALTER TABLE public.financial_profiles
  ADD COLUMN first_name text,
  ADD COLUMN last_name text,
  ADD COLUMN current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN longest_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN last_active_date date,
  ADD COLUMN points integer NOT NULL DEFAULT 0,
  ADD COLUMN level_id text NOT NULL DEFAULT 'sky';

CREATE OR REPLACE FUNCTION public.protect_progress_columns()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF coalesce(current_setting('namaa.progress', true), '') <> 'on' THEN
    IF TG_OP = 'INSERT' THEN
      NEW.current_streak := 0; NEW.longest_streak := 0; NEW.last_active_date := NULL;
      NEW.points := 0; NEW.level_id := 'sky';
    ELSE
      NEW.current_streak := OLD.current_streak; NEW.longest_streak := OLD.longest_streak;
      NEW.last_active_date := OLD.last_active_date; NEW.points := OLD.points; NEW.level_id := OLD.level_id;
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER financial_profiles_protect_progress
BEFORE INSERT OR UPDATE ON public.financial_profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_progress_columns();

CREATE OR REPLACE FUNCTION public.record_activity()
RETURNS public.financial_profiles
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  p public.financial_profiles;
  today date := (now() AT TIME ZONE 'Asia/Riyadh')::date;
  streak int; best int; decisions int; pts int; lvl text; ranks text[] := ARRAY['sky','sapphire','platinum','gold','diamond','royal'];
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  PERFORM set_config('namaa.progress', 'on', true);
  INSERT INTO public.financial_profiles (user_id) VALUES (uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO p FROM public.financial_profiles WHERE user_id = uid FOR UPDATE;
  IF p.last_active_date = today THEN streak := p.current_streak;
  ELSIF p.last_active_date = today - 1 THEN streak := p.current_streak + 1;
  ELSE streak := 1; END IF;
  best := greatest(p.longest_streak, streak);
  SELECT count(*) INTO decisions FROM public.savings_decisions WHERE user_id = uid;
  pts := best * 10 + decisions * 20;
  lvl := CASE WHEN pts >= 7200 THEN 'royal' WHEN pts >= 3600 THEN 'diamond' WHEN pts >= 1800 THEN 'gold'
              WHEN pts >= 900 THEN 'platinum' WHEN pts >= 300 THEN 'sapphire' ELSE 'sky' END;
  IF array_position(ranks, lvl) < coalesce(array_position(ranks, p.level_id), 1) THEN lvl := p.level_id; END IF;
  UPDATE public.financial_profiles SET current_streak = streak, longest_streak = best, last_active_date = today,
    points = greatest(p.points, pts), level_id = lvl
  WHERE user_id = uid RETURNING * INTO p;
  PERFORM set_config('namaa.progress', 'off', true);
  RETURN p;
END $$;

REVOKE EXECUTE ON FUNCTION public.record_activity() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.record_activity() TO authenticated;