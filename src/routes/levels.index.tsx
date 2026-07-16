import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { PremiumBankCard } from "@/components/PremiumBankCard";
import {
  LEVELS,
  currentUserPoints,
  getCurrentLevel,
  getNextLevel,
  getProgress,
} from "@/lib/levels";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/levels/")({
  component: LevelsIndex,
  head: () => ({
    meta: [
      { title: "مستويات البطاقة | نماء" },
      { name: "description", content: "استكشف مستويات بطاقة نماء الست وتقدّم من Sky إلى Royal." },
    ],
  }),
});

function LevelsIndex() {
  const current = getCurrentLevel();
  const next = getNextLevel();
  const progress = getProgress();
  const currentIndex = LEVELS.findIndex((l) => l.id === current.id);

  return (
    <main className="min-h-screen pb-20">
      <AppHeader title="مستويات البطاقة" back="/home" />

      {/* Progress header */}
      <section className="px-5">
        <div className="rounded-3xl glass p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#E7A0CC]/30 px-2.5 py-1 text-[10px] font-bold text-[#E84797]">
              {currentUserPoints} نقطة
            </span>
            <div className="text-right">
              <p className="text-[11px] text-muted-foreground">مستواك الحالي</p>
              <p className="text-lg font-bold text-primary">
                {current.arabic} · {current.english}
              </p>
            </div>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/60">
            <div
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg, #E7A0CC, #E84797)",
              }}
            />
          </div>
          {next ? (
            <p className="mt-2 text-right text-[11px] text-muted-foreground">
              تبقّى <span className="font-bold text-[#E84797]">{next.minPoints - currentUserPoints}</span>{" "}
              نقطة للترقية إلى {next.arabic}
            </p>
          ) : (
            <p className="mt-2 text-right text-[11px] text-emerald-700">
              وصلت إلى أعلى مستوى — الملكي 👑
            </p>
          )}
        </div>
      </section>

      {/* Levels list */}
      <section className="mt-6 space-y-6 px-5">
        {LEVELS.map((lvl, i) => {
          const unlocked = i <= currentIndex;
          const isCurrent = i === currentIndex;
          return (
            <Link
              key={lvl.id}
              to="/levels/$level"
              params={{ level: lvl.id }}
              className="block animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isCurrent && (
                    <span className="rounded-full bg-[#E84797] px-2 py-0.5 text-[10px] font-bold text-white">
                      مستواك
                    </span>
                  )}
                  {!unlocked && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      مقفل
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {lvl.emoji ? `${lvl.emoji} ` : ""}
                    {lvl.english}
                  </p>
                  <p className="text-lg font-bold text-primary">{lvl.arabic}</p>
                </div>
              </div>

              <PremiumBankCard level={lvl} unlocked={unlocked} isCurrent={isCurrent} />

              <p className="mt-3 text-right text-xs text-muted-foreground">{lvl.tagline}</p>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
