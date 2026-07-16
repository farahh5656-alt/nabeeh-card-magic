import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/weekly-savings")({
  component: WeeklySavings,
  head: () => ({
    meta: [
      { title: "وفّرت هذا الأسبوع | نماء" },
      { name: "description", content: "تفاصيل وفوراتك الأسبوعية وقراراتك الذكية." },
    ],
  }),
});

const DAILY = [
  { day: "السبت", amount: 45 },
  { day: "الأحد", amount: 90 },
  { day: "الاثنين", amount: 60 },
  { day: "الثلاثاء", amount: 130 },
  { day: "الأربعاء", amount: 75 },
  { day: "الخميس", amount: 140 },
  { day: "الجمعة", amount: 80 },
];

const AVOIDED = [
  { emoji: "☕", name: "قهوة يومية", save: 84 },
  { emoji: "🍔", name: "وجبة سريعة", save: 65 },
  { emoji: "🛒", name: "شراء اندفاعي", save: 220 },
  { emoji: "📱", name: "اشتراك غير مستخدم", save: 49 },
];

const SMART = [
  { emoji: "🏷️", text: "استخدمت كود خصم على مشترياتك", save: 60 },
  { emoji: "🍳", text: "طبخت وجبة العشاء في البيت", save: 85 },
  { emoji: "🚗", text: "شاركت رحلة بدل التاكسي", save: 57 },
];

function WeeklySavings() {
  const total = DAILY.reduce((a, b) => a + b.amount, 0);
  const max = Math.max(...DAILY.map((d) => d.amount));

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="وفّرت هذا الأسبوع" back="/home" />

      {/* Hero total */}
      <section className="px-5">
        <div
          className="rounded-3xl p-6 text-white shadow-xl"
          style={{
            background: "linear-gradient(135deg, #94C2DA 0%, #4E7CB2 60%, #203F9A 100%)",
          }}
        >
          <p className="text-xs opacity-80">إجمالي وفوراتك هذا الأسبوع</p>
          <p className="mt-2 text-4xl font-bold tracking-tight">+ {total} SAR</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] opacity-90">
            <span>✨</span>
            <span>أعلى وفر أسبوعي لك خلال الشهر</span>
          </div>
        </div>
      </section>

      {/* Daily chart */}
      <section className="mt-5 px-5">
        <div className="rounded-3xl glass p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">SAR</span>
            <h2 className="text-sm font-bold text-primary">الوفر اليومي 📊</h2>
          </div>
          <div className="flex h-40 items-end justify-between gap-2">
            {DAILY.map((d, i) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-32 w-full items-end">
                  <div
                    className="w-full rounded-t-xl transition-all"
                    style={{
                      height: `${(d.amount / max) * 100}%`,
                      background: "linear-gradient(180deg, #E84797 0%, #E7A0CC 100%)",
                      boxShadow: "0 4px 12px -4px rgba(232,71,151,0.5)",
                      animation: `growUp 0.6s ease-out ${i * 60}ms both`,
                    }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-primary">{d.amount}</p>
                <p className="text-[10px] text-muted-foreground">{d.day}</p>
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes growUp { from { height: 0; opacity: 0; } }`}</style>
      </section>

      {/* Avoided products */}
      <section className="mt-5 px-5">
        <h2 className="mb-3 text-right text-sm font-bold text-primary">🛍️ منتجات قررت عدم شرائها</h2>
        <div className="space-y-2">
          {AVOIDED.map((a, i) => (
            <div
              key={a.name}
              className="flex items-center justify-between rounded-2xl glass p-4 animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                +{a.save} SAR
              </span>
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold text-primary">{a.name}</p>
                <span className="text-2xl">{a.emoji}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Smart decisions */}
      <section className="mt-5 px-5">
        <h2 className="mb-3 text-right text-sm font-bold text-primary">🧠 قرارات ذكية زادت وفرك</h2>
        <div className="space-y-2">
          {SMART.map((s) => (
            <div
              key={s.text}
              className="flex items-center justify-between rounded-2xl p-4 text-white"
              style={{ background: "linear-gradient(135deg, #4E7CB2 0%, #203F9A 100%)" }}
            >
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">+{s.save} SAR</span>
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold">{s.text}</p>
                <span className="text-2xl">{s.emoji}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomNav />
    </main>
  );
}
