import { createFileRoute, Link } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/decisions")({
  component: DecisionsPage,
  head: () => ({
    meta: [
      { title: "القرارات الذكية | نماء" },
      { name: "description", content: "قراراتك المالية الأذكى والتوفير الذي حققته." },
    ],
  }),
});

const DECISIONS = [
  {
    emoji: "☕",
    title: "صنعت قهوتك في المنزل بدل المقهى",
    save: 25,
    note: "كل يوم قهوة بيتية = وفر شهري 750 ريال.",
  },
  {
    emoji: "📱",
    title: "ألغيت اشتراك التطبيق غير المستخدم",
    save: 49,
    note: "588 ريال سنوياً رجعت لجيبك.",
  },
  {
    emoji: "🏷️",
    title: "استخدمت كود خصم قبل الدفع",
    save: 60,
    note: "٥ ثواني بحث = ٦٠ ريال وفر.",
  },
  {
    emoji: "🍳",
    title: "طبخت وجبة العشاء في المنزل",
    save: 85,
    note: "أوفر وأصح من الطلب الخارجي.",
  },
  {
    emoji: "🛒",
    title: "أجّلت شراء اندفاعي 24 ساعة",
    save: 220,
    note: "قاعدة الـ24 ساعة أنقذتك من الندم.",
  },
  {
    emoji: "🚗",
    title: "استخدمت النقل المشترك",
    save: 40,
    note: "توفير وقود ومصاريف صيانة.",
  },
];

function DecisionsPage() {
  const total = DECISIONS.reduce((a, b) => a + b.save, 0);

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="القرارات الذكية" back="/home" />

      <section className="px-5">
        <div
          className="rounded-3xl p-6 text-white"
          style={{ background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)" }}
        >
          <p className="text-xs opacity-90">مجموع ما وفّرته من قراراتك الذكية</p>
          <p className="mt-2 text-4xl font-bold">+ {total} SAR</p>
          <p className="mt-2 text-[11px] opacity-90">🏆 12 قرار ذكي هذا الشهر</p>
        </div>
      </section>

      <section className="mt-5 space-y-3 px-5">
        {DECISIONS.map((d, i) => (
          <div
            key={d.title}
            className="rounded-3xl glass p-4 animate-fade-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-start justify-between">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                +{d.save} SAR
              </span>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">{d.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{d.note}</p>
                </div>
                <span className="text-2xl">{d.emoji}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-6 px-5">
        <Link
          to="/decisions-history"
          className="block w-full rounded-full bg-primary py-4 text-center text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 active:scale-[0.98]"
        >
          🏆 شاهد أفضل قراراتك على الإطلاق
        </Link>
      </section>

      <BottomNav />
    </main>
  );
}
