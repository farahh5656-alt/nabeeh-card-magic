import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import nabeeh from "@/assets/nabeeh.png";

export const Route = createFileRoute("/scan")({
  component: ScanPage,
  head: () => ({
    meta: [
      { title: "المسح الذكي | نماء" },
      { name: "description", content: "امسح أي منتج ودع نَبيه يحلله لك فوراً." },
    ],
  }),
});

type Category = "need" | "luxury";
interface Product {
  name: string;
  price: number;
  category: Category;
  budgetImpact: string;
  suggestion: string;
  save: number;
  emoji: string;
}

const CATALOG: Product[] = [
  {
    name: "قهوة من المقهى",
    price: 22,
    category: "luxury",
    emoji: "☕",
    budgetImpact: "لو تكررت يومياً = 660 ريال شهرياً من ميزانية الترفيه.",
    suggestion: "جهّز قهوتك ببيتك، الطعم قريب والفرق يروح لهدفك.",
    save: 18,
  },
  {
    name: "سماعات لاسلكية",
    price: 499,
    category: "luxury",
    emoji: "🎧",
    budgetImpact: "تستهلك 34% من ميزانية الإلكترونيات لهذا الشهر.",
    suggestion: "أجّل الشراء 30 يوم — عادة الرغبة تخف والسعر ينزل.",
    save: 499,
  },
  {
    name: "خبز وحليب",
    price: 18,
    category: "need",
    emoji: "🥛",
    budgetImpact: "ضمن حدود ميزانية البقالة الأسبوعية.",
    suggestion: "شراء ذكي — استمر بالتخطيط الأسبوعي للبقالة.",
    save: 0,
  },
  {
    name: "وجبة مطعم فاخر",
    price: 185,
    category: "luxury",
    emoji: "🍽️",
    budgetImpact: "تعادل 3 وجبات منزلية — تأثير متوسط على الميزانية.",
    suggestion: "خصّص وجبة خارجية واحدة بالأسبوع فقط.",
    save: 120,
  },
  {
    name: "اشتراك تطبيق شهري",
    price: 49,
    category: "luxury",
    emoji: "📱",
    budgetImpact: "588 ريال سنوياً من ميزانية الاشتراكات.",
    suggestion: "ألغِ الاشتراك واستخدم البديل المجاني.",
    save: 49,
  },
];

function ScanPage() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<Product | null>(null);

  const runScan = () => {
    setResult(null);
    setScanning(true);
    setTimeout(() => {
      const pick = CATALOG[Math.floor(Math.random() * CATALOG.length)];
      setResult(pick);
      setScanning(false);
    }, 1400);
  };

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="المسح الذكي" back="/home" />

      {/* Scanner viewport */}
      <section className="px-5">
        <div
          className="relative flex h-72 items-center justify-center overflow-hidden rounded-[2rem] border border-white/60"
          style={{
            background:
              "linear-gradient(135deg, rgba(148,194,218,0.35) 0%, rgba(232,71,151,0.15) 100%)",
          }}
        >
          {/* corner brackets */}
          {["top-4 right-4 border-t-2 border-r-2", "top-4 left-4 border-t-2 border-l-2", "bottom-4 right-4 border-b-2 border-r-2", "bottom-4 left-4 border-b-2 border-l-2"].map(
            (c) => (
              <span key={c} className={`absolute h-6 w-6 rounded-md border-[#E84797] ${c}`} />
            ),
          )}
          {scanning && (
            <div
              className="absolute inset-x-8 h-1 rounded-full bg-[#E84797] shadow-[0_0_18px_#E84797]"
              style={{ animation: "scanline 1.4s ease-in-out infinite alternate" }}
            />
          )}
          <div className="text-center">
            <p className="text-6xl">📸</p>
            <p className="mt-2 text-sm text-primary/70">
              {scanning ? "جاري تحليل المنتج..." : "وجّه الكاميرا نحو المنتج"}
            </p>
          </div>
        </div>

        <button
          onClick={runScan}
          disabled={scanning}
          className="mt-4 w-full rounded-full py-4 text-sm font-bold text-white shadow-lg transition active:scale-[0.98] disabled:opacity-70"
          style={{
            background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)",
            boxShadow: "0 10px 30px -10px rgba(232,71,151,0.55)",
          }}
        >
          {scanning ? "..." : "📷 ابدأ المسح الآن"}
        </button>
      </section>

      {/* Result */}
      {result && (
        <section className="mt-6 animate-fade-in px-5">
          <div className="rounded-3xl glass p-5">
            <div className="flex items-start justify-between">
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  result.category === "need"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-[#E7A0CC]/30 text-[#E84797]"
                }`}
              >
                {result.category === "need" ? "🟢 حاجة" : "🌸 كماليات"}
              </span>
              <div className="text-right">
                <p className="text-4xl">{result.emoji}</p>
                <p className="mt-1 text-base font-bold text-primary">{result.name}</p>
                <p className="text-xs text-muted-foreground">SAR {result.price}</p>
              </div>
            </div>

            <Row icon="📊" label="تأثيره على الميزانية" text={result.budgetImpact} />
            <Row icon="💡" label="اقتراح نَبيه" text={result.suggestion} />

            {result.save > 0 && (
              <div
                className="mt-4 rounded-2xl p-4 text-white"
                style={{ background: "linear-gradient(135deg, #4E7CB2 0%, #203F9A 100%)" }}
              >
                <p className="text-[11px] opacity-80">قد توفّر</p>
                <p className="text-2xl font-bold">+ {result.save} SAR</p>
                <p className="mt-1 text-[11px] opacity-90">إذا تجنّبت هذه الشراء الآن</p>
              </div>
            )}

            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/60 p-3">
              <img src={nabeeh} alt="نَبيه" className="h-10 w-10 rounded-full object-cover" />
              <p className="text-xs text-primary">
                <span className="font-bold text-[#E84797]">نَبيه:</span> القرار لك، أنا بس أنوّر لك الطريق ✨
              </p>
            </div>
          </div>
        </section>
      )}

      <style>{`@keyframes scanline { from { top: 15%; } to { top: 85%; } }`}</style>

      <BottomNav />
    </main>
  );
}

function Row({ icon, label, text }: { icon: string; label: string; text: string }) {
  return (
    <div className="mt-4 rounded-2xl bg-white/50 p-3 text-right">
      <div className="flex items-center justify-end gap-1.5">
        <p className="text-[11px] font-bold text-primary">{label}</p>
        <span>{icon}</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-primary/80">{text}</p>
    </div>
  );
}
