import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/decisions-history")({
  component: DecisionsHistory,
  head: () => ({
    meta: [
      { title: "أفضل قراراتك الذكية | نماء" },
      { name: "description", content: "تايم لاين لأفضل قراراتك المالية عبر الأشهر." },
    ],
  }),
});

const TIMELINE = [
  { month: "يوليو 2026", emoji: "🏠", title: "أجّلت تجديد الأثاث", save: 3200, note: "خصصت المبلغ لصندوق الطوارئ." },
  { month: "يونيو 2026", emoji: "✈️", title: "حجزت التذاكر مبكراً", save: 1450, note: "خصم الحجز المبكر وفّر لك 42%." },
  { month: "مايو 2026", emoji: "📱", title: "غيّرت باقة الاتصال", save: 780, note: "نفس المزايا بسعر أقل." },
  { month: "أبريل 2026", emoji: "🛒", title: "عدّلت قائمة التسوق الأسبوعية", save: 620, note: "بدون هدر أو مكررات." },
  { month: "مارس 2026", emoji: "🚗", title: "بعت السيارة الثانية", save: 5400, note: "وفر تأمين وصيانة وبنزين." },
  { month: "فبراير 2026", emoji: "☕", title: "أوقفت عادة القهوة اليومية", save: 720, note: "الشهر الأول من التغيير." },
];

function DecisionsHistory() {
  const total = TIMELINE.reduce((a, b) => a + b.save, 0);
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
          <p className="mt-2 text-[11px] opacity-90">👑 قرارات غيّرت مسارك المالي</p>
        </div>
      </section>

      {/* Timeline */}
      <section className="mt-6 px-5">
        <div className="relative pr-6">
          <span className="absolute right-2 top-1 bottom-1 w-px bg-primary/20" />
          {TIMELINE.map((t, i) => (
            <div
              key={t.title}
              className="relative mb-5 animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span
                className="absolute -right-[19px] top-3 h-3 w-3 rounded-full ring-4 ring-background"
                style={{ background: "linear-gradient(135deg, #E84797, #E7A0CC)" }}
              />
              <p className="mb-1 text-right text-[11px] text-muted-foreground">{t.month}</p>
              <div className="rounded-3xl glass p-4">
                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    +{t.save.toLocaleString("ar-SA")} SAR
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{t.title}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{t.note}</p>
                    </div>
                    <span className="text-2xl">{t.emoji}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomNav />
    </main>
  );
}
