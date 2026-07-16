import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import logo from "@/assets/namaa-logo.png";
import nabeeh from "@/assets/nabeeh.png";
import { CardLevelsStrip } from "@/components/CardLevelsStrip";
import { PremiumBankCard } from "@/components/PremiumBankCard";
import {
  LEVELS,
  currentUserPoints,
  getCurrentLevel,
  getNextLevel,
  getProgress,
} from "@/lib/levels";

export const Route = createFileRoute("/home")({
  component: Home,
  head: () => ({
    meta: [
      { title: "الرئيسية | نماء" },
      { name: "description", content: "لوحة نماء الرئيسية — بطاقتك، مستواك، ومساعدك الذكي نَبيه." },
    ],
  }),
});

function Home() {
  const navigate = useNavigate();
  const current = getCurrentLevel();
  const next = getNextLevel();
  const progress = getProgress();

  return (
    <main className="min-h-screen pb-32">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-6">
        <button
          aria-label="حسابي"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30"
        >
          <span className="text-sm font-bold">م</span>
        </button>

        <img src={logo} alt="نماء" width={72} height={72} className="object-contain" />

        <button
          aria-label="التنبيهات"
          className="flex h-11 w-11 items-center justify-center rounded-full glass text-primary"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 17h5l-1.5-2V11a6.5 6.5 0 10-13 0v4L4 17h5m6 0a3 3 0 11-6 0"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      {/* Streak pill */}
      <div className="mt-5 flex justify-center">
        <div className="flex items-center gap-2 rounded-full glass px-4 py-2">
          <span className="text-lg">🔥</span>
          <span className="text-sm font-bold text-primary">18 يومًا متتالية</span>
        </div>
      </div>

      {/* Main card */}
      <section className="mt-6 px-5">
        <PremiumBankCard level={current} unlocked isCurrent />
      </section>

      {/* Stats row */}
      <section className="mt-4 grid grid-cols-2 gap-3 px-5">
        <StatCard
          label="المستوى"
          value={current.arabic}
          icon="👑"
          onClick={() => navigate({ to: "/levels" })}
        />
        <StatCard
          label="سلسلة الإنجاز"
          value="18 يومًا"
          icon="🔥"
        />
      </section>

      {/* Progress to next level */}
      {next && (
        <section className="mt-4 px-5">
          <Link
            to="/levels"
            className="block rounded-3xl glass p-4 transition active:scale-[0.99]"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#E84797]">
                {next.minPoints - currentUserPoints} نقطة للترقية
              </span>
              <span className="font-bold text-primary">التالي: {next.arabic}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/60">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #E7A0CC, #E84797)",
                }}
              />
            </div>
            <p className="mt-2 text-right text-[11px] text-muted-foreground">
              {progress}% من الطريق نحو {next.english}
            </p>
          </Link>
        </section>
      )}

      {/* Smart Scan CTA */}
      <section className="mt-5 px-5">
        <button
          className="animate-pulse-soft group relative flex w-full items-center justify-between overflow-hidden rounded-3xl px-6 py-5 text-right text-white shadow-xl transition active:scale-[0.98]"
          style={{
            background:
              "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)",
          }}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/25 backdrop-blur-sm">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 9V6a3 3 0 013-3h3M21 9V6a3 3 0 00-3-3h-3M3 15v3a3 3 0 003 3h3M21 15v3a3 3 0 01-3 3h-3M8 12h8"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="text-[11px] opacity-90">الميزة الرئيسية</p>
            <p className="text-lg font-bold">📸 المسح الذكي</p>
            <p className="mt-0.5 text-[11px] opacity-90">امسح أي منتج وسيحلّله نَبيه فوراً</p>
          </div>
        </button>
      </section>

      {/* Levels strip preview */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-5">
          <Link to="/levels" className="text-xs font-semibold text-[#E84797]">
            عرض الكل
          </Link>
          <h2 className="text-base font-bold text-primary">مستويات البطاقة</h2>
        </div>
        <div className="mt-3 px-5">
          <CardLevelsStrip currentLevelId={current.id} />
        </div>
      </section>

      {/* Challenge card */}
      <section className="mt-5 px-5">
        <div className="rounded-3xl glass p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#E7A0CC]/30 px-2.5 py-1 text-[10px] font-bold text-[#E84797]">
              +2 نقطة
            </span>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">تحدي اليوم</p>
              <p className="text-base font-bold text-primary">وفّر 50 ريال قبل المغرب</p>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/60">
            <div
              className="h-full w-[60%] rounded-full"
              style={{ background: "linear-gradient(90deg, #E7A0CC, #E84797)" }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px]">
            <span className="font-semibold text-primary">60%</span>
            <span className="text-muted-foreground">30 / 50 ريال</span>
          </div>
        </div>
      </section>

      {/* Levels count */}
      <section className="mt-3 grid grid-cols-2 gap-3 px-5">
        <StatCard label="قرارات ذكية" value="12 قرار" icon="🏆" />
        <StatCard
          label="وفّرت هذا الأسبوع"
          value="+ 620 SAR"
          icon="✨"
          gradient
        />
      </section>

      {/* Upgrade CTA */}
      <section className="mt-5 px-5">
        <button
          onClick={() => navigate({ to: "/levels" })}
          className="w-full rounded-full bg-primary py-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98]"
        >
          {"<"} جرّب ترقية البطاقة للمستوى التالي
        </button>
      </section>

      {/* Nabeeh floating chat prompt */}
      <NabeehPrompt />
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
  gradient,
  onClick,
}: {
  label: string;
  value: string;
  icon?: string;
  gradient?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-3xl p-4 text-right transition active:scale-[0.98]"
      style={
        gradient
          ? {
              background: "linear-gradient(135deg, #94C2DA 0%, #4E7CB2 100%)",
              color: "white",
              boxShadow: "0 10px 30px -15px rgba(78,124,178,0.6)",
            }
          : {
              background: "rgba(255,255,255,0.65)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(255,255,255,0.6)",
              boxShadow: "0 10px 30px -20px rgba(32,63,154,0.25)",
            }
      }
    >
      <div className="flex items-center justify-between">
        <span className="text-lg opacity-80">{icon}</span>
        <p className={`text-[11px] ${gradient ? "text-white/80" : "text-muted-foreground"}`}>
          {label}
        </p>
      </div>
      <p className={`mt-2 text-xl font-bold ${gradient ? "text-white" : "text-primary"}`}>
        {value}
      </p>
    </button>
  );
}

function NabeehPrompt() {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-x-0 bottom-4 z-30 px-4">
      <div className="mx-auto flex max-w-md items-center gap-3 rounded-3xl glass p-3 pr-4 shadow-2xl">
        <button
          onClick={() => navigate({ to: "/chat" })}
          className="relative shrink-0 transition active:scale-90"
          aria-label="افتح محادثة نَبيه"
        >
          <span className="animate-pulse-soft absolute inset-0 rounded-full" />
          <span className="animate-float block h-14 w-14 overflow-hidden rounded-full ring-2 ring-white shadow-lg">
            <img src={nabeeh} alt="نَبيه" className="h-full w-full object-cover" />
          </span>
          <span className="absolute bottom-0 left-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
        </button>
        <button
          onClick={() => navigate({ to: "/chat" })}
          className="flex-1 rounded-2xl bg-white/70 px-3 py-2 text-right"
        >
          <p className="text-[11px] font-semibold text-[#E84797]">نَبيه · مساعدك المالي</p>
          <p className="text-xs text-primary">حيّاك الله! جاهز نتخذ قرار مالي ذكي اليوم؟</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">اضغط للمحادثة ←</p>
        </button>
      </div>
    </div>
  );
}
