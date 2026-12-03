import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { NamaaLogo } from "@/components/NamaaLogo";
import { supabase } from "@/integrations/supabase/client";
import { getMyProfile } from "@/lib/financial-profile";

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
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const goNext = async () => {
    const r = await getMyProfile();
    navigate({ to: r && (!r.profile?.onboarding_completed || !r.profile?.first_name || !r.profile?.last_name) ? "/onboarding" : "/home", replace: true });
  };

  const handleSubmit = async () => {
    setMsg(null);
    if (password.length < 6) return setMsg({ ok: false, text: "كلمة المرور لازم تكون 6 أحرف على الأقل." });
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        if (error) throw error;
        if (data.session) return await goNext();
        setMsg({ ok: true, text: "أرسلنا لك رابط تأكيد على بريدك، أكّده ثم سجّل دخولك." });
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await goNext();
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setMsg({
        ok: false,
        text: /invalid login/i.test(m)
          ? "البريد أو كلمة المرور غير صحيحة."
          : /not confirmed/i.test(m)
            ? "أكّد بريدك الإلكتروني أولاً من الرابط اللي وصلك."
            : /registered|exists/i.test(m)
              ? "هذا البريد مسجّل من قبل، سجّل دخولك."
              : "صار خطأ، جرّب مرة ثانية.",
      });
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!email.trim()) return setMsg({ ok: false, text: "اكتب بريدك أولاً عشان نرسل لك رابط الاستعادة." });
    await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/login` });
    setMsg({ ok: true, text: "إذا البريد مسجّل، بيوصلك رابط لاستعادة كلمة المرور." });
  };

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
            handleSubmit();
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
            disabled={busy}
            className="mt-2 w-full rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? "لحظة..." : mode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول"}
          </button>

          {msg && (
            <p role="alert" className={`text-center text-xs font-semibold ${msg.ok ? "text-primary" : "text-destructive"}`}>
              {msg.text}
            </p>
          )}

          <div className="flex items-center justify-between text-[12px]">
            <button type="button" onClick={forgot} className="font-semibold text-[#E84797]">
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
          {mode === "signin" ? "ليس لديك حساب؟" : "عندك حساب؟"}{" "}
          <button
            type="button"
            onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMsg(null); }}
            className="font-bold text-primary"
          >
            {mode === "signin" ? "إنشاء حساب جديد" : "تسجيل الدخول"}
          </button>
        </p>
      </div>
    </main>
  );
}
