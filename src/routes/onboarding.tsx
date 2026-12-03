import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NameField } from "@/components/NameField";
import nabeeh from "@/assets/nabeeh.png";
import { useQueryClient } from "@tanstack/react-query";
import { formatBalanceInput, getMyProfile, parseBalance, saveMyProfile, saveMyName, PROFILE_KEY } from "@/lib/financial-profile";

export const Route = createFileRoute("/onboarding")({
  ssr: false,
  component: Onboarding,
  head: () => ({
    meta: [
      { title: "وضعك المالي | نماء" },
      { name: "description", content: "أدخل رصيدك الحالي عشان يساعدك نماء تخطط لأموالك وتحقق أهدافك." },
      { property: "og:title", content: "وضعك المالي | نماء" },
      { property: "og:description", content: "أدخل رصيدك الحالي عشان يساعدك نماء تخطط لأموالك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function Onboarding() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"name" | "balance">("balance");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    getMyProfile().then((r) => {
      if (!r) return navigate({ to: "/login", replace: true });
      if (r.profile?.current_balance != null) setValue(formatBalanceInput(String(r.profile.current_balance)));
      if (!r.profile?.first_name || !r.profile?.last_name) setStep("name");
      setReady(true);
    });
  }, [navigate]);

  const submit = async (skip: boolean) => {
    setError("");
    let balance: number | null = null;
    if (!skip) {
      if (!value.trim()) return setError("فضلاً أدخل رصيدك، أو اختر تخطي هذه الخطوة.");
      balance = parseBalance(value);
      if (balance === null) return setError("المبلغ غير صحيح، أدخل أرقام فقط (مثال: 2,500).");
    }
    setSaving(true);
    try {
      await saveMyProfile(balance);
      await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      navigate({ to: "/home", replace: true });
    } catch {
      setError("ما قدرنا نحفظ بياناتك، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  };

  const submitName = async () => {
    setError("");
    if (!firstName.trim() || !lastName.trim()) return setError("فضلاً أدخل الاسم الأول واسم العائلة.");
    setSaving(true);
    try {
      await saveMyName(firstName.slice(0, 50), lastName.slice(0, 50));
      await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      setStep("balance");
    } catch {
      setError("ما قدرنا نحفظ اسمك، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center px-6 py-10"
      style={{ background: "linear-gradient(180deg, #EFE8E0 0%, #F3E4EC 60%, #DDE9F3 100%)" }}
    >
      <div className={`w-full max-w-sm transition-opacity duration-500 ${ready ? "animate-fade-in opacity-100" : "opacity-0"}`}>
        <div className="relative mx-auto h-36 w-36">
          <div className="absolute inset-0 rounded-full opacity-50 blur-2xl" style={{ background: "radial-gradient(circle, #94C2DA, transparent 70%)" }} />
          <img src={nabeeh} alt="نَبيه" className="relative h-full w-full animate-float object-contain" />
          <span className="absolute -left-2 top-4 text-2xl animate-bounce">🪙</span>
          <span className="absolute -right-1 bottom-6 text-xl animate-pulse">💰</span>
        </div>

        {step === "name" ? (
          <>
            <h1 className="mt-5 text-center text-2xl font-bold text-primary">وش نناديك؟ 👋</h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">أدخل اسمك عشان يظهر على بطاقتك.</p>
            <form onSubmit={(e) => { e.preventDefault(); submitName(); }} className="mt-7 space-y-4 rounded-3xl glass p-6">
              <NameField label="الاسم الأول" value={firstName} onChange={(v) => { setFirstName(v); setError(""); }} />
              <NameField label="اسم العائلة" value={lastName} onChange={(v) => { setLastName(v); setError(""); }} />
              {error && <p role="alert" className="text-right text-xs font-semibold text-destructive">{error}</p>}
              <button type="submit" disabled={saving} className="w-full rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98] disabled:opacity-60">
                {saving ? "جارٍ الحفظ..." : "التالي"}
              </button>
            </form>
          </>
        ) : (<>
        <h1 className="mt-5 text-center text-2xl font-bold text-primary">خلّنا نتعرف على وضعك المالي 💰</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          أدخل بياناتك عشان نساعدك تخطط لأموالك وتحقق أهدافك.
        </p>

        <form
          onSubmit={(e) => { e.preventDefault(); submit(false); }}
          className="mt-7 space-y-4 rounded-3xl glass p-6"
        >
          <label className="block">
            <span className="mb-2 block text-right text-sm font-bold text-primary">كم رصيدك الحالي في البنك؟</span>
            <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-4 focus-within:ring-2 focus-within:ring-ring">
              <input
                inputMode="decimal"
                dir="ltr"
                value={value}
                onChange={(e) => { setValue(formatBalanceInput(e.target.value)); setError(""); }}
                placeholder="أدخل المبلغ بالريال السعودي"
                aria-invalid={!!error}
                className="w-full bg-transparent text-right text-2xl font-bold text-primary placeholder:text-sm placeholder:font-normal placeholder:text-muted-foreground/60 focus:outline-none"
              />
              <span className="shrink-0 text-sm font-bold text-[#4E7CB2]">ر.س</span>
            </div>
            <span className="mt-1.5 block text-right text-[11px] text-muted-foreground">مثال: 2500 ريال</span>
          </label>

          {error && <p role="alert" className="text-right text-xs font-semibold text-destructive">{error}</p>}

          <p className="flex items-start gap-2 rounded-2xl bg-[#94C2DA]/20 p-3 text-right text-[11px] leading-5 text-primary">
            <span>🔒</span>
            معلوماتك المالية خاصة بك، وتُستخدم لمساعدتك في التخطيط المالي.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? "جارٍ الحفظ..." : "التالي"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submit(true)}
            className="w-full text-center text-xs font-semibold text-muted-foreground underline-offset-4 hover:underline"
          >
            يمكنك تخطي هذه الخطوة
          </button>
        </form>
        </>)}
      </div>
    </main>
  );
}

