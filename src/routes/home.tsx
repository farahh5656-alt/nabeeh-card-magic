import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/namaa-logo.png";
import nabeeh from "@/assets/nabeeh.png";
import { CardLevelsStrip } from "@/components/CardLevelsStrip";
import { PremiumBankCard } from "@/components/PremiumBankCard";
import { BottomNav } from "@/components/BottomNav";
import { useMyProfile } from "@/hooks/use-my-profile";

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
  const { profile, points, current, next, progress } = useMyProfile();
  const [showRecent, setShowRecent] = useState(false);

  return (
    <main className="min-h-screen pb-32">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-6">
        <Link
          to="/account"
          aria-label="حسابي"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30"
        >
          <span className="text-sm font-bold">{profile?.firstName?.[0] ?? "؟"}</span>
        </Link>

        <img src={logo} alt="نماء" className="h-10 w-auto object-contain" />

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

      {profile?.firstName && (
        <p className="mt-4 text-center text-base font-bold text-primary">أهلاً يا {profile.firstName} 👋</p>
      )}

      {/* Streak pill */}
      <div className="mt-4 flex justify-center">
        <div className="flex items-center gap-2 rounded-full glass px-4 py-2">
          <span className="text-lg">🔥</span>
          <span className="text-sm font-bold text-primary">{profile?.streak ?? 0} يومًا متتالية</span>
        </div>
      </div>

      {/* Main card */}
      <section className="mt-5 px-5">
        <PremiumBankCard level={current} unlocked isCurrent holderName={profile?.fullName} balance={profile?.balance} />
      </section>

      {/* Progress to next level */}
      {next && (
        <section className="mt-4 px-5">
          <Link
            to="/cards"
            className="block rounded-3xl glass p-4 transition active:scale-[0.99]"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#E84797]">
                {next.minPoints - points} نقطة للترقية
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

      {/* 3 interactive stat cards */}
      <section className="mt-4 grid grid-cols-3 gap-2.5 px-5">
        <StatCard
          label="وفّرت هذا الأسبوع"
          value="+620"
          unit="SAR"
          icon="✨"
          gradient
          onClick={() => navigate({ to: "/weekly-savings" })}
        />
        <StatCard
          label="القرارات الذكية"
          value="12"
          unit="قرار"
          icon="🏆"
          onClick={() => navigate({ to: "/decisions" })}
        />
        <StatCard
          label="أحدث قراراتي"
          value="+219"
          unit="SAR"
          icon="🧠"
          onClick={() => setShowRecent(true)}
        />
      </section>

      {/* Levels strip preview */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-5">
          <Link to="/cards" className="text-xs font-semibold text-[#E84797]">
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

      {/* Nabeeh floating chat prompt */}
      <NabeehPrompt />

      {/* Bottom nav */}
      <BottomNav />

      {/* Recent decisions modal */}
      {showRecent && <RecentDecisionsModal onClose={() => setShowRecent(false)} />}
    </main>
  );
}

function StatCard({
  label,
  value,
  unit,
  icon,
  gradient,
  onClick,
}: {
  label: string;
  value: string;
  unit?: string;
  icon?: string;
  gradient?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl p-3 text-right transition active:scale-[0.96]"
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
        <span className="text-base opacity-80">{icon}</span>
        <p className={`text-[10px] leading-tight ${gradient ? "text-white/85" : "text-muted-foreground"}`}>
          {label}
        </p>
      </div>
      <p className={`mt-2 text-lg font-bold ${gradient ? "text-white" : "text-primary"}`}>
        {value}
      </p>
      {unit && (
        <p className={`text-[10px] ${gradient ? "text-white/80" : "text-muted-foreground"}`}>
          {unit}
        </p>
      )}
    </button>
  );
}

function RecentDecisionsModal({ onClose }: { onClose: () => void }) {
  const items = [
    { emoji: "☕", text: "صنعت قهوتك في المنزل بدلاً من المقهى", save: 25 },
    { emoji: "📱", text: "ألغيت اشتراك التطبيق", save: 49 },
    { emoji: "🏷️", text: "استخدمت كود خصم", save: 60 },
    { emoji: "🍳", text: "طبخت وجبة العشاء في المنزل", save: 85 },
  ];
  const total = items.reduce((a, b) => a + b.save, 0);
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-slide-up rounded-t-[2rem] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-primary/20" />
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            +{total} SAR
          </span>
          <h2 className="text-right text-lg font-bold text-primary">🧠 أحدث قراراتك الذكية</h2>
        </div>

        <ul className="mt-5 space-y-2.5">
          {items.map((it, i) => (
            <li
              key={it.text}
              className="flex items-center justify-between rounded-2xl bg-primary/5 p-3 animate-fade-in"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm">
                +{it.save} SAR
              </span>
              <div className="flex items-center gap-2.5 text-right">
                <p className="text-xs font-semibold text-primary">{it.text}</p>
                <span className="text-xl">{it.emoji}</span>
              </div>
            </li>
          ))}
        </ul>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/30 active:scale-[0.98]"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

function NabeehPrompt() {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-x-0 bottom-24 z-30 px-4">
      <div className="mx-auto flex max-w-md items-center gap-3 rounded-3xl glass p-3 pr-4 shadow-2xl">
        <button
          onClick={() => navigate({ to: "/chat" })}
          className="relative shrink-0 transition active:scale-90"
          aria-label="افتح محادثة نَبيه"
        >
          <span className="animate-pulse-soft absolute inset-0 rounded-full" />
          <span className="animate-float block h-14 w-14 overflow-hidden rounded-full ring-2 ring-white shadow-lg bg-white">
            <img src={nabeeh} alt="نَبيه" className="h-full w-full object-cover object-top" />
          </span>
          <span className="absolute bottom-0 left-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
        </button>
        <button
          onClick={() => navigate({ to: "/chat" })}
          className="flex-1 rounded-2xl bg-white/70 px-3 py-2 text-right"
        >
          <p className="text-[11px] font-semibold text-[#E84797]">نَبيه · مساعدك المالي</p>
          <p className="text-xs text-primary">حيّاك الله! جاهز نتخذ قرار مالي ذكي اليوم؟</p>
        </button>
      </div>
    </div>
  );
}
