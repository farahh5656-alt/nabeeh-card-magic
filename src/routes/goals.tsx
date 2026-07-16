import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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

interface Goal {
  id: string;
  emoji: string;
  title: string;
  target: number;
  saved: number;
  eta: string;
  tip: string;
  color: string;
}

const INITIAL: Goal[] = [
  {
    id: "travel",
    emoji: "✈️",
    title: "سفر إلى اليابان",
    target: 18000,
    saved: 7200,
    eta: "ديسمبر 2026",
    tip: "زوّد ادخارك 250 ريال أسبوعياً لتصل قبل شهرين.",
    color: "#4E7CB2",
  },
  {
    id: "car",
    emoji: "🚗",
    title: "شراء سيارة جديدة",
    target: 90000,
    saved: 32000,
    eta: "أغسطس 2027",
    tip: "استفد من كاش باك البطاقة الملكية لتسريع الوصول.",
    color: "#203F9A",
  },
  {
    id: "home",
    emoji: "🏠",
    title: "منزل جديد",
    target: 350000,
    saved: 84000,
    eta: "2029",
    tip: "خصص 20% من الدخل الشهري للهدف السكني.",
    color: "#E84797",
  },
  {
    id: "edu",
    emoji: "🎓",
    title: "دراسة الماجستير",
    target: 45000,
    saved: 15600,
    eta: "سبتمبر 2027",
    tip: "ابحث عن منح جزئية لتقليل المبلغ المستهدف.",
    color: "#94C2DA",
  },
  {
    id: "laptop",
    emoji: "💻",
    title: "لابتوب جديد",
    target: 8500,
    saved: 5200,
    eta: "أكتوبر 2026",
    tip: "أنت على بُعد 3 قرارات ذكية فقط 🎯",
    color: "#E7A0CC",
  },
];

const TEMPLATES = [
  { emoji: "✈️", label: "سفر" },
  { emoji: "🚗", label: "سيارة" },
  { emoji: "🏠", label: "منزل" },
  { emoji: "🎓", label: "دراسة" },
  { emoji: "💻", label: "لابتوب" },
];

function GoalsPage() {
  const [goals, setGoals] = useState(INITIAL);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ emoji: "🎯", title: "", target: "" });

  const addGoal = () => {
    if (!form.title || !form.target) return;
    setGoals((g) => [
      ...g,
      {
        id: crypto.randomUUID(),
        emoji: form.emoji,
        title: form.title,
        target: Number(form.target),
        saved: 0,
        eta: "قريباً",
        tip: "ابدأ بأول قرار ذكي اليوم!",
        color: "#4E7CB2",
      },
    ]);
    setOpen(false);
    setForm({ emoji: "🎯", title: "", target: "" });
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
        {goals.map((g, i) => {
          const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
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
                type="number"
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                placeholder="10000"
                className="w-full rounded-2xl bg-primary/5 px-4 py-3 text-right text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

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
