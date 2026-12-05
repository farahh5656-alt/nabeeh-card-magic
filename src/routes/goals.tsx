import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GOALS_KEY, listGoalsWithProgress, addGoal as addGoalDb, deleteGoal, type GoalWithProgress } from "@/lib/goals";
import { parseBalance } from "@/lib/financial-profile";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/goals")({
  component: GoalsPage,
  head: () => ({
    meta: [
      { title: "الأهداف | نماء" },
      { name: "description", content: "أنشئ أهداف الادخار وتابع تقدمك مع نصائح نَبيه." },
    ],
  }),
});

const COLORS = ["#4E7CB2", "#203F9A", "#E84797", "#94C2DA", "#E7A0CC"];

function etaText(g: GoalWithProgress): string {
  if (g.percent >= 100) return "تم تحقيق الهدف 🎉";
  const days = Math.max(1, (Date.now() - new Date(g.created_at).getTime()) / 86400000);
  if (g.saved <= 0) return "ابدأ بأول قرار";
  const perDay = g.saved / days;
  const d = new Date(Date.now() + (g.remaining / perDay) * 86400000);
  return d.toLocaleDateString("ar-SA", { month: "long", year: "numeric" });
}

function tipText(g: GoalWithProgress): string {
  if (g.percent >= 100) return "مبروك! وصلت هدفك، تقدر تبدأ هدف جديد 🎯";
  if (g.saved <= 0) return "سجّل قرار ادخاري واربطه بهذا الهدف عشان يبدأ يتحرك.";
  return `باقي لك ${g.remaining.toLocaleString("ar-SA")} ريال. كل قرار ادخاري تربطه بالهدف يقرّبك أكثر.`;
}

const TEMPLATES = [
  { emoji: "✈️", label: "سفر" },
  { emoji: "🚗", label: "سيارة" },
  { emoji: "🏠", label: "منزل" },
  { emoji: "🎓", label: "دراسة" },
  { emoji: "💻", label: "لابتوب" },
];

function GoalsPage() {
  const queryClient = useQueryClient();
  const { data: goals = [] } = useQuery({ queryKey: GOALS_KEY, queryFn: listGoalsWithProgress });
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ emoji: "🎯", title: "", target: "" });

  const addGoal = async () => {
    const target = parseBalance(form.target);
    if (!form.title.trim() || target === null || target <= 0) return setErr("اكتب اسم الهدف ومبلغ صحيح.");
    try {
      await addGoalDb(form.emoji, form.title.trim().slice(0, 100), target);
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY });
      setOpen(false); setErr("");
      setForm({ emoji: "🎯", title: "", target: "" });
    } catch { setErr("ما قدرنا نحفظ الهدف، تأكد إنك مسجّل دخول."); }
  };

  const removeGoal = async (id: string) => {
    if (!confirm("متأكد تبي تحذف هذا الهدف؟ قراراتك الادخارية بتبقى محفوظة.")) return;
    await deleteGoal(id).catch(() => {});
    queryClient.invalidateQueries({ queryKey: GOALS_KEY });
  };

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="أهدافي" back="/home" />

      <section className="px-5">
        <div className="rounded-3xl glass p-5 text-right">
          <p className="text-xs text-muted-foreground">أهدافك النشطة</p>
          <p className="mt-1 text-2xl font-bold text-primary">{goals.length} أهداف</p>
          <button
            onClick={() => setOpen(true)}
            className="mt-4 w-full rounded-full py-3 text-sm font-bold text-white shadow-lg active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)" }}
          >
            + أضف هدف ادخار جديد
          </button>
        </div>
      </section>

      <section className="mt-5 space-y-4 px-5">
        {goals.map((g0, i) => {
          const g = { ...g0, color: COLORS[i % COLORS.length]!, eta: etaText(g0), tip: tipText(g0) };
          const pct = g.percent;
          return (
            <div
              key={g.id}
              className="rounded-3xl glass p-5 animate-fade-in"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className="flex items-start justify-between">
                <span
                  className="rounded-full px-3 py-1 text-[11px] font-bold text-white"
                  style={{ background: g.color }}
                >
                  {pct}%
                </span>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-base font-bold text-primary">{g.title}</p>
                    <p className="text-[11px] text-muted-foreground">الوصول المتوقع: {g.eta}</p>
                  </div>
                  <span className="text-3xl">{g.emoji}</span>
                </div>
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/60">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${g.color}, #E84797)`,
                  }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-primary">
                  {g.saved.toLocaleString("ar-SA")} / {g.target.toLocaleString("ar-SA")} SAR
                </span>
                <span className="text-muted-foreground">المتبقي: {g.remaining.toLocaleString("ar-SA")} SAR</span>
                <button onClick={() => removeGoal(g.id)} className="font-semibold text-destructive">حذف</button>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-white/60 p-3 text-right">
                <p className="flex-1 text-[11px] text-primary">
                  <span className="font-bold text-[#E84797]">💡 نَبيه:</span> {g.tip}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Create modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md animate-slide-up rounded-t-[2rem] bg-white p-6">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-primary/20" />
            <h2 className="text-right text-lg font-bold text-primary">🎯 أنشئ هدفاً جديداً</h2>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.label}
                  onClick={() => setForm((f) => ({ ...f, emoji: t.emoji, title: t.label }))}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                    form.emoji === t.emoji ? "bg-primary text-white" : "bg-primary/10 text-primary"
                  }`}
                >
                  <span>{t.emoji}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-right text-xs font-semibold text-primary">اسم الهدف</span>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="مثال: رحلة إلى تركيا"
                className="w-full rounded-2xl bg-primary/5 px-4 py-3 text-right text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-right text-xs font-semibold text-primary">المبلغ المستهدف (SAR)</span>
              <input
                inputMode="decimal"
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                placeholder="10000"
                className="w-full rounded-2xl bg-primary/5 px-4 py-3 text-right text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            {err && <p role="alert" className="mt-3 text-right text-xs font-semibold text-destructive">{err}</p>}
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full border border-primary/20 py-3 text-sm font-bold text-primary"
              >
                إلغاء
              </button>
              <button
                onClick={addGoal}
                className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-white"
              >
                إنشاء الهدف
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
