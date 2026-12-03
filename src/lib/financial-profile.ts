import { supabase } from "@/integrations/supabase/client";

export const MAX_BALANCE = 1_000_000_000;

/** Parse user-typed balance ("2,500" / "٢٥٠٠") into a number, or null if invalid. */
export function parseBalance(raw: string): number | null {
  const ascii = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[,،\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(ascii)) return null;
  const n = Number(ascii);
  if (!Number.isFinite(n) || n < 0 || n > MAX_BALANCE) return null;
  return n;
}

/** Format digits with thousands separators while typing. */
export function formatBalanceInput(raw: string): string {
  const ascii = raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.]/g, "");
  const [int = "", dec] = ascii.split(".");
  const intFmt = int.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return dec !== undefined ? `${intFmt}.${dec.slice(0, 2)}` : intFmt;
}

export async function getMyProfile() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase
    .from("financial_profiles")
    .select("current_balance, currency, onboarding_completed, first_name, last_name")
    .eq("user_id", u.user.id)
    .maybeSingle();
  return { userId: u.user.id, profile: data };
}

export async function saveMyProfile(balance: number | null) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not signed in");
  const row: { user_id: string; currency: string; onboarding_completed: boolean; updated_at: string; current_balance?: number } = {
    user_id: u.user.id,
    currency: "SAR",
    onboarding_completed: true,
    updated_at: new Date().toISOString(),
  };
  if (balance !== null) row.current_balance = balance;
  const { error } = await supabase.from("financial_profiles").upsert(row, { onConflict: "user_id" });
  if (error) throw error;
}

export const PROFILE_KEY = ["my-profile"] as const;

export type MyProfile = {
  firstName: string;
  lastName: string;
  fullName: string;
  balance: number | null;
  points: number;
  levelId: string;
  streak: number;
  onboardingCompleted: boolean;
};

/** Records today's activity (streak/level are computed in the database) and returns the latest profile. */
export async function fetchMyProfile(): Promise<MyProfile | null> {
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await supabase.rpc("record_activity");
  if (error) throw error;
  const p = data as unknown as {
    first_name: string | null; last_name: string | null; current_balance: number | null;
    points: number; level_id: string; current_streak: number; onboarding_completed: boolean;
  };
  const firstName = p.first_name ?? "";
  const lastName = p.last_name ?? "";
  return {
    firstName, lastName,
    fullName: `${firstName} ${lastName}`.trim(),
    balance: p.current_balance == null ? null : Number(p.current_balance),
    points: p.points, levelId: p.level_id, streak: p.current_streak,
    onboardingCompleted: p.onboarding_completed,
  };
}

export async function saveMyName(firstName: string, lastName: string) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("not signed in");
  const { error } = await supabase.from("financial_profiles").upsert(
    { user_id: u.user.id, first_name: firstName.trim(), last_name: lastName.trim(), updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}
