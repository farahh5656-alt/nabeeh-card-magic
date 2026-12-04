import { supabase } from "@/integrations/supabase/client";

export type Goal = { id: string; emoji: string; title: string; target: number; created_at: string };
export type GoalWithProgress = Goal & { saved: number; remaining: number; percent: number };

export const GOALS_KEY = ["my-goals"] as const;

/** Saved = sum of decisions linked to the goal (each decision counted once). */
export function computeGoalProgress(goal: Goal, decisions: { goal_id: string | null; amount: number }[]): GoalWithProgress {
  const saved = Math.round(decisions.filter((d) => d.goal_id === goal.id).reduce((a, d) => a + Number(d.amount), 0) * 100) / 100;
  const remaining = Math.max(0, Math.round((goal.target - saved) * 100) / 100);
  const percent = Math.min(100, Math.round((saved / goal.target) * 100));
  return { ...goal, saved, remaining, percent };
}

export async function listGoalsWithProgress(): Promise<GoalWithProgress[]> {
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) return [];
  const [g, d] = await Promise.all([
    supabase.from("savings_goals").select("id, emoji, title, target, created_at").order("created_at"),
    supabase.from("savings_decisions").select("goal_id, amount").not("goal_id", "is", null),
  ]);
  if (g.error) throw g.error;
  if (d.error) throw d.error;
  const decs = (d.data ?? []).map((x) => ({ goal_id: x.goal_id, amount: Number(x.amount) }));
  return (g.data ?? []).map((x) => computeGoalProgress({ ...x, target: Number(x.target) }, decs));
}

export async function addGoal(emoji: string, title: string, target: number) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not signed in");
  const { error } = await supabase.from("savings_goals").insert({ user_id: u.user.id, emoji, title, target });
  if (error) throw error;
}

export async function deleteGoal(id: string) {
  const { error } = await supabase.from("savings_goals").delete().eq("id", id);
  if (error) throw error;
}
