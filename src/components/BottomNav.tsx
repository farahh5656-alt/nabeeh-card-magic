import { Link, useRouterState } from "@tanstack/react-router";
// Cast Link "to" to any because path types are strict; targets are real routes.
const L = Link as unknown as (props: { to: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode; "aria-label"?: string }) => JSX.Element;
import { Home, ScanLine, Target, CreditCard, User, type LucideIcon } from "lucide-react";

type Tab = { to: string; label: string; icon: LucideIcon; accent?: boolean };

const TABS: Tab[] = [
  { to: "/home", label: "الرئيسية", icon: Home },
  { to: "/scan", label: "المسح الذكي", icon: ScanLine, accent: true },
  { to: "/goals", label: "الأهداف", icon: Target },
  { to: "/cards", label: "البطاقات", icon: CreditCard },
  { to: "/account", label: "حسابي", icon: User },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      dir="rtl"
      className="fixed inset-x-0 bottom-0 z-40 pb-[max(env(safe-area-inset-bottom),8px)]"
    >
      <div className="mx-auto max-w-md px-3 pt-2">
        <div className="flex items-center justify-between rounded-full glass px-2 py-2 shadow-2xl">
          {TABS.map(({ to, label, icon: Icon, accent }) => {
            const active = pathname === to || (to === "/home" && pathname === "/");
            if (accent) {
              return (
                <Link
                  key={to}
                  to={to}
                  className="relative -mt-8 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-xl transition active:scale-95"
                  style={{
                    background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)",
                    boxShadow: "0 10px 30px -8px rgba(232,71,151,0.55)",
                  }}
                  aria-label={label}
                >
                  <Icon size={26} strokeWidth={2.2} />
                </Link>
              );
            }
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 transition ${
                  active ? "text-primary" : "text-primary/50"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                <span className={`text-[10px] ${active ? "font-bold" : "font-medium"}`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
