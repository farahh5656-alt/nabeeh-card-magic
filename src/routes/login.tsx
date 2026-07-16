import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { NamaaLogo } from "@/components/NamaaLogo";

export const Route = createFileRoute("/login")({
  component: Login,
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | نماء" },
      { name: "description", content: "سجّل الدخول إلى نماء وابدأ رحلتك نحو قرارات مالية أذكى." },
    ],
  }),
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center px-6 py-10"
      style={{
        background:
          "linear-gradient(180deg, #EFE8E0 0%, #F3E4EC 60%, #DDE9F3 100%)",
      }}
    >
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex flex-col items-center">
          <NamaaLogo size={120} />
          <h1 className="mt-6 text-2xl font-bold text-primary">أهلاً بك في نماء</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            ابدأ رحلتك نحو قرارات مالية أذكى.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/home" });
          }}
          className="mt-8 space-y-4 rounded-3xl glass p-6"
        >
          <label className="block">
            <span className="mb-1.5 block text-right text-xs font-semibold text-primary">
              البريد الإلكتروني
            </span>
            <input
              type="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-2xl bg-white/70 px-4 py-3 text-right text-sm text-primary placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-right text-xs font-semibold text-primary">
              كلمة المرور
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl bg-white/70 px-4 py-3 text-right text-sm text-primary placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          <button
            type="submit"
            className="mt-2 w-full rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98]"
          >
            تسجيل الدخول
          </button>

          <div className="flex items-center justify-between text-[12px]">
            <button type="button" className="font-semibold text-[#E84797]">
              نسيت كلمة المرور؟
            </button>
            <button
              type="button"
              onClick={() => navigate({ to: "/home" })}
              className="font-semibold text-primary"
            >
              الدخول كضيف
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          ليس لديك حساب؟{" "}
          <Link to="/home" className="font-bold text-primary">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </main>
  );
}
