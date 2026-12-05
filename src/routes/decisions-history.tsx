import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GOALS_KEY, listGoalsWithProgress } from "@/lib/goals";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { parseBalance, formatBalanceInput } from "@/lib/financial-profile";
import { addDecision, deleteDecision, listDecisions, sumDecisions, updateDecision, type Decision } from "@/lib/decisions";

export const Route = createFileRoute("/decisions-history")({
  ssr: false,
  component: DecisionsHistory,
  head: () => ({
    meta: [
      { title: "أفضل قراراتك الذكية | نماء" },
      { name: "description", content: "سجّل قراراتك الادخارية وتابع مجموع ما وفّرته." },
      { property: "og:title", content: "أفضل قراراتك الذكية | نماء" },
      { property: "og:description", content: "سجّل قراراتك الادخارية وتابع مجموع ما وفّرته." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("ar-SA", { day: "numeric", month: "long", year: "numeric" });

function DecisionsHistory() {
  const [items, setItems] = useState<Decision[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [goalId, setGoalId] = useState("");
  const queryClient = useQueryClient();
  const { data: goals = [] } = useQuery({ queryKey: GOALS_KEY, queryFn: listGoalsWithProgress });
  const syncGoals = () => queryClient.invalidateQueries({ queryKey: GOALS_KEY });

  const load = () => listDecisions().then(setItems).catch(() => setError("ما قدرنا نجيب قراراتك، جرّب مرة ثانية."));

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      if (data.user) load();
    });
  }, []);

  const startAdd = () => { setEditId(null); setDesc(""); setAmount(""); setDate(today()); setGoalId(""); setError(""); setOpen(true); };
  const startEdit = (d: Decision) => {
    setEditId(d.id); setDesc(d.description); setAmount(formatBalanceInput(String(d.amount))); setDate(d.decided_on); setGoalId(d.goal_id ?? ""); setError(""); setOpen(true);
  };

  const save = async () => {
    const text = desc.trim();
    if (!text) return setError("اكتب وش القرار اللي وفّرت فيه.");
    const n = parseBalance(amount);
    if (n === null || n <= 0) return setError("أدخل مبلغ صحيح أكبر من صفر.");
    setSaving(true);
    try {
      if (editId) await updateDecision(editId, text.slice(0, 500), n, date || today(), goalId || null);
      else await addDecision(text.slice(0, 500), n, date || today(), goalId || null);
      setOpen(false);
      await Promise.all([load(), syncGoals()]);
    } catch {
      setError("ما قدرنا نحفظ، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("متأكد تبي تحذف هذا القرار؟")) return;
    try { await deleteDecision(id); setItems((l) => l.filter((x) => x.id !== id)); syncGoals(); } catch { setError("ما قدرنا نحذف، جرّب مرة ثانية."); }
  };

  const total = sumDecisions(items);
  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="أفضل قراراتك الذكية" back="/decisions" />

      <section className="px-5">
        <div
          className="rounded-3xl p-6 text-white"
          style={{ background: "linear-gradient(135deg, #203F9A 0%, #001A66 100%)" }}
        >
          <p className="text-xs opacity-80">إجمالي وفوراتك من قراراتك الكبرى</p>
          <p className="mt-2 text-4xl font-bold">+ {total.toLocaleString("ar-SA")} SAR</p>
          <p className="mt-2 text-[11px] opacity-90">👑 {items.length.toLocaleString("ar-SA")} قرار غيّر مسارك المالي</p>
        </div>
      </section>

      <section className="mt-5 px-5">
        {signedIn === false ? (
          <Link to="/login" className="block w-full rounded-full bg-primary py-4 text-center text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30">
            سجّل دخولك عشان تحفظ قراراتك
          </Link>
        ) : (
          <button
            onClick={startAdd}
            className="block w-full rounded-full bg-primary py-4 text-center text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 active:scale-[0.98]"
          >
            ＋ أضف قرار ادخاري
          </button>
        )}
        {error && !open && <p role="alert" className="mt-2 text-right text-xs font-semibold text-destructive">{error}</p>}
      </section>

      <section className="mt-6 px-5">
        {signedIn && items.length === 0 && (
          <p className="rounded-3xl glass p-5 text-center text-sm text-muted-foreground">ما سجّلت أي قرار للحين. أضف أول قرار وفّرت فيه 💪</p>
        )}
        <div className="relative pr-6">
          {items.length > 0 && <span className="absolute right-2 top-1 bottom-1 w-px bg-primary/20" />}
          {items.map((t, i) => (
            <div key={t.id} className="relative mb-5 animate-fade-in" style={{ animationDelay: `${Math.min(i, 8) * 80}ms` }}>
              <span
                className="absolute -right-[19px] top-3 h-3 w-3 rounded-full ring-4 ring-background"
                style={{ background: "linear-gradient(135deg, #E84797, #E7A0CC)" }}
              />
              <p className="mb-1 text-right text-[11px] text-muted-foreground">{fmtDate(t.decided_on)}</p>
              <div className="rounded-3xl glass p-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    +{t.amount.toLocaleString("ar-SA")} SAR
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="whitespace-pre-wrap break-words text-sm font-bold text-primary">{t.description}</p>
                      {t.goal_id && goals.find((g) => g.id === t.goal_id) && (
                        <p className="mt-1 text-[11px] text-[#4E7CB2]">🎯 {goals.find((g) => g.id === t.goal_id)!.title}</p>
                      )}
                      <div className="mt-2 flex justify-end gap-3 text-[11px] font-semibold">
                        <button onClick={() => startEdit(t)} className="text-[#4E7CB2]">✏️ تعديل</button>
                        <button onClick={() => remove(t.id)} className="text-destructive">🗑️ حذف</button>
                      </div>
                    </div>
                    <span className="text-2xl">💡</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 animate-fade-in" onClick={() => !saving && setOpen(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); save(); }}
            className="w-full max-w-md space-y-4 rounded-t-3xl bg-background p-6 pb-10 shadow-2xl"
          >
            <h2 className="text-right text-lg font-bold text-primary">{editId ? "تعديل القرار" : "أضف قرار ادخاري"}</h2>
            <label className="block">
              <span className="mb-1.5 block text-right text-sm font-bold text-primary">وش القرار اللي وفّرت فيه؟</span>
              <textarea
                value={desc}
                onChange={(e) => { setDesc(e.target.value); setError(""); }}
                maxLength={500}
                rows={3}
                placeholder="اكتب إنجازك بأسلوبك..."
                className="w-full rounded-2xl bg-white/80 p-3 text-right text-sm text-primary focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-right text-sm font-bold text-primary">المبلغ اللي وفّرته</span>
              <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 focus-within:ring-2 focus-within:ring-ring">
                <input
                  inputMode="decimal"
                  dir="ltr"
                  value={amount}
                  onChange={(e) => { setAmount(formatBalanceInput(e.target.value)); setError(""); }}
                  placeholder="0"
                  className="w-full bg-transparent text-right text-xl font-bold text-primary focus:outline-none"
                />
                <span className="shrink-0 text-sm font-bold text-[#4E7CB2]">ر.س</span>
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-right text-sm font-bold text-primary">التاريخ</span>
              <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-2xl bg-white/80 px-4 py-3 text-right text-sm text-primary focus:outline-none focus:ring-2 focus:ring-ring" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-right text-sm font-bold text-primary">الهدف الادخاري (اختياري)</span>
              <select value={goalId} onChange={(e) => setGoalId(e.target.value)}
                className="w-full rounded-2xl bg-white/80 px-4 py-3 text-right text-sm text-primary focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="">بدون هدف</option>
                {goals.map((g) => <option key={g.id} value={g.id}>{g.emoji} {g.title}</option>)}
              </select>
            </label>
            {error && <p role="alert" className="text-right text-xs font-semibold text-destructive">{error}</p>}
            <div className="flex gap-3">
              <button type="submit" disabled={saving}
                className="flex-1 rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 disabled:opacity-60">
                {saving ? "جارٍ الحفظ..." : "حفظ"}
              </button>
              <button type="button" disabled={saving} onClick={() => setOpen(false)}
                className="rounded-full glass px-6 py-3.5 text-sm font-bold text-primary">إلغاء</button>
            </div>
          </form>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
