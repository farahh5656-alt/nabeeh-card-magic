import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { useMyProfile } from "@/hooks/use-my-profile";
import { PremiumBankCard } from "@/components/PremiumBankCard";
import { LEVELS, type Level } from "@/lib/levels";

export const Route = createFileRoute("/levels/$level")({
  component: LevelDetail,
  loader: ({ params }) => {
    const lvl = LEVELS.find((l) => l.id === params.level);
    if (!lvl) throw notFound();
    return { level: lvl };
  },
  head: ({ loaderData }) => {
    const l = loaderData?.level;
    return {
      meta: [
        { title: l ? `${l.arabic} · ${l.english} | نماء` : "المستوى | نماء" },
        {
          name: "description",
          content: l ? `${l.tagline} — تعرّف على مزايا مستوى ${l.arabic} في نماء.` : "",
        },
      ],
    };
  },
  notFoundComponent: () => (
    <main className="flex min-h-screen items-center justify-center px-6">
      <p className="text-primary">المستوى غير موجود.</p>
    </main>
  ),
});

function LevelDetail() {
  const { level } = Route.useLoaderData() as { level: Level };
  const { profile, current } = useMyProfile();
  const currentIndex = LEVELS.findIndex((l) => l.id === current.id);
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  const unlocked = idx <= currentIndex;

  return (
    <main className="min-h-screen pb-20">
      <AppHeader title={`${level.arabic} · ${level.english}`} back="/levels" />

      <section className="px-5 animate-fade-in">
        <PremiumBankCard level={level} unlocked={unlocked} isCurrent={idx === currentIndex} size="lg" holderName={profile?.fullName} balance={profile?.balance} />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {level.emoji ? `${level.emoji} ` : ""}
          {level.tagline}
        </p>
      </section>

      <Section title="متطلبات فتح المستوى" icon="🎯">
        <p className="text-sm leading-relaxed text-primary">{level.requirement}</p>
      </Section>

      <Section title="المزايا" icon="✨">
        <ul className="space-y-2.5">
          {level.benefits.map((b) => (
            <li key={b} className="flex items-start gap-2 text-sm text-primary">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E84797]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="المكافآت المفتوحة" icon="🎁">
        <div className="flex flex-wrap gap-2">
          {level.rewards.map((r) => (
            <span
              key={r}
              className="rounded-full bg-[#E7A0CC]/25 px-3 py-1.5 text-xs font-semibold text-[#E84797]"
            >
              {r}
            </span>
          ))}
        </div>
      </Section>

      {!unlocked && (
        <div className="mt-6 px-5">
          <button className="w-full rounded-full bg-primary py-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 active:scale-[0.98]">
            استمر بالادخار لفتح هذا المستوى
          </button>
        </div>
      )}
    </main>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 px-5">
      <div className="rounded-3xl glass p-5">
        <div className="mb-3 flex items-center justify-end gap-2">
          <h2 className="text-sm font-bold text-primary">{title}</h2>
          <span className="text-base">{icon}</span>
        </div>
        {children}
      </div>
    </section>
  );
}
