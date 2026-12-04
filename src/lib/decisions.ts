import { supabase } from "@/integrations/supabase/client";

export type Decision = { id: string; description: string; amount: number; decided_on: string; goal_id: string | null };

export function sumDecisions(list: { amount: number }[]): number {
  return Math.round(list.reduce((a, d) => a + Number(d.amount), 0) * 100) / 100;
}

export async function listDecisions(): Promise<Decision[]> {
  const { data, error } = await supabase
    .from("savings_decisions")
    .select("id, description, amount, decided_on, goal_id")
    .order("decided_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((d) => ({ ...d, amount: Number(d.amount) }));
}

export async function addDecision(description: string, amount: number, decided_on: string, goal_id: string | null = null) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not signed in");
  const { error } = await supabase.from("savings_decisions").insert({ user_id: u.user.id, description, amount, decided_on, goal_id });
  if (error) throw error;
}

export async function updateDecision(id: string, description: string, amount: number, decided_on: string, goal_id: string | null = null) {
  const { error } = await supabase
    .from("savings_decisions")
    .update({ description, amount, decided_on, goal_id, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteDecision(id: string) {
  const { error } = await supabase.from("savings_decisions").delete().eq("id", id);
  if (error) throw error;
}
