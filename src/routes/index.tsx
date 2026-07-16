import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NamaaLogo } from "@/components/NamaaLogo";

export const Route = createFileRoute("/")({
  component: Splash,
  head: () => ({
    meta: [
      { title: "نماء | قرارات مالية أذكى" },
      { name: "description", content: "ابدأ رحلتك المالية مع نماء — مساعدك الذكي للقرارات اليومية." },
    ],
  }),
});

function Splash() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1800);
    const t2 = setTimeout(() => navigate({ to: "/login" }), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigate]);

  return (
    <main
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 20% 20%, #EFE8E0 0%, #E7D5DE 40%, #C7DBEA 100%)",
      }}
    >
      {/* soft glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #94C2DA, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 left-1/3 h-96 w-96 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, #E7A0CC, transparent 70%)" }}
      />

      <div className="animate-fade-in flex flex-col items-center">
        <NamaaLogo size={220} />
        <h1 className="mt-8 text-3xl font-bold text-primary">اهلاً بك في نماء</h1>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          قرارات مالية أذكى تبدأ من هنا.
        </p>
      </div>

      <div className="absolute bottom-10 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary/60"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </main>
  );
}
