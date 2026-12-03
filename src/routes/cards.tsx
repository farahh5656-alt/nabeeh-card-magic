import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import { useMyProfile } from "@/hooks/use-my-profile";
import { PremiumBankCard } from "@/components/PremiumBankCard";
import { CardLevelsStrip } from "@/components/CardLevelsStrip";
import {
  LEVELS,
  points,
} from "@/lib/levels";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/cards")({
  component: CardsPage,
  head: () => ({
    meta: [
      { title: "البطاقات | نماء" },
      { name: "description", content: "بطاقتك الحالية ومستوياتك في نماء." },
    ],
  }),
});

function CardsPage() {
  const { profile, points, current, next, progress } = useMyProfile();
  const currentIndex = LEVELS.findIndex((l) => l.id === current.id);

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="البطاقات" back="/home" />

      <section className="px-5">
        <PremiumBankCard level={current} unlocked isCurrent holderName={profile?.fullName} balance={profile?.balance} />
      </section>

      <section className="mt-5 px-5">
        <div className="rounded-3xl glass p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#E7A0CC]/30 px-2.5 py-1 text-[10px] font-bold text-[#E84797]">
              {points} نقطة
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
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, #E7A0CC, #E84797)" }}
            />
          </div>
          {next && (
            <p className="mt-2 text-right text-[11px] text-muted-foreground">
              تبقّى <span className="font-bold text-[#E84797]">{next.minPoints - points}</span> نقطة للترقية إلى {next.arabic}
            </p>
          )}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 px-5 text-right">
          <h2 className="text-base font-bold text-primary">جميع المستويات</h2>
        </div>
        <div className="px-5">
          <CardLevelsStrip currentLevelId={current.id} />
        </div>
      </section>

      <section className="mt-6 space-y-4 px-5">
        {LEVELS.map((lvl, i) => {
          const unlocked = i <= currentIndex;
          const isCurrent = i === currentIndex;
          return (
            <Link
              key={lvl.id}
              to="/levels/$level"
              params={{ level: lvl.id }}
              className="block animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <PremiumBankCard level={lvl} unlocked={unlocked} isCurrent={isCurrent} size="sm" holderName={profile?.fullName} balance={profile?.balance} />
            </Link>
          );
        })}
      </section>

      <BottomNav />
    </main>
  );
}
