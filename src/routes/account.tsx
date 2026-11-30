import { createFileRoute, Link } from "@tanstack/react-router";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import { getCurrentLevel, currentUserPoints } from "@/lib/levels";

export const Route = createFileRoute("/account")({
  component: AccountPage,
  head: () => ({
    meta: [
      { title: "حسابي | نماء" },
      { name: "description", content: "معلومات حسابك وإعدادات نماء." },
    ],
  }),
});

const MENU = [
  { icon: "💰", label: "وضعي المالي (الرصيد)", to: "/onboarding" },
  { icon: "🏆", label: "أفضل قراراتي", to: "/decisions-history" },
  { icon: "🎯", label: "أهدافي", to: "/goals" },
  { icon: "💳", label: "بطاقاتي", to: "/cards" },
  { icon: "💬", label: "محادثة نَبيه", to: "/chat" },
];

function AccountPage() {
  const level = getCurrentLevel();
  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="حسابي" back="/home" />

      <section className="px-5">
        <div className="rounded-3xl glass p-6 text-center">
          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-white shadow-lg"
            style={{ background: "linear-gradient(135deg, #4E7CB2 0%, #203F9A 100%)" }}
          >
            ف
          </div>
          <h1 className="mt-3 text-lg font-bold text-primary">فرح فهد</h1>
          <p className="text-xs text-muted-foreground">farah.fahad@namaa.sa</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
              👑 {level.arabic}
            </span>
            <span className="rounded-full bg-[#E7A0CC]/30 px-3 py-1 text-[11px] font-bold text-[#E84797]">
              {currentUserPoints} نقطة
            </span>
          </div>
        </div>
      </section>

      <section className="mt-5 space-y-2 px-5">
        {MENU.map((m) => (
          <Link
            key={m.label}
            to={m.to}
            className="flex items-center justify-between rounded-2xl glass px-4 py-4 transition active:scale-[0.99]"
          >
            <span className="text-primary/40">›</span>
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-primary">{m.label}</p>
              <span className="text-xl">{m.icon}</span>
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-6 px-5">
        <Link
          to="/login"
          className="block w-full rounded-full border border-primary/20 bg-white/60 py-3 text-center text-sm font-bold text-primary"
        >
          تسجيل الخروج
        </Link>
      </section>

      <BottomNav />
    </main>
  );
}
