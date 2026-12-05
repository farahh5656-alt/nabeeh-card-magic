import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useMyProfile } from "@/hooks/use-my-profile";
import { saveMyName, PROFILE_KEY } from "@/lib/financial-profile";
import { NameField } from "@/components/NameField";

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
  const { profile, current: level, points } = useMyProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const saveName = async () => {
    setErr("");
    if (!first.trim() || !last.trim()) return setErr("فضلاً أدخل الاسم الأول واسم العائلة.");
    setBusy(true);
    try {
      await saveMyName(first.slice(0, 50), last.slice(0, 50));
      await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      setEditing(false);
    } catch {
      setErr("ما قدرنا نحفظ اسمك، جرّب مرة ثانية.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="حسابي" back="/home" />

      <section className="px-5">
        <div className="rounded-3xl glass p-6 text-center">
          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-white shadow-lg"
            style={{ background: "linear-gradient(135deg, #4E7CB2 0%, #203F9A 100%)" }}
          >
            {profile?.firstName?.[0] ?? "؟"}
          </div>
          <h1 className="mt-3 text-lg font-bold text-primary">{profile?.fullName || "—"}</h1>
          {editing ? (
            <form onSubmit={(e) => { e.preventDefault(); saveName(); }} className="mt-3 space-y-3">
              <NameField label="الاسم الأول" value={first} onChange={setFirst} />
              <NameField label="اسم العائلة" value={last} onChange={setLast} />
              {err && <p role="alert" className="text-right text-xs font-semibold text-destructive">{err}</p>}
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(false)} className="flex-1 rounded-full border border-primary/20 py-2.5 text-xs font-bold text-primary">إلغاء</button>
                <button type="submit" disabled={busy} className="flex-1 rounded-full bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">{busy ? "جارٍ الحفظ..." : "حفظ"}</button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => { setFirst(profile?.firstName ?? ""); setLast(profile?.lastName ?? ""); setEditing(true); }} className="mt-1 text-xs font-semibold text-[#E84797]">✏️ تعديل الاسم</button>
          )}
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
              👑 {level.arabic}
            </span>
            <span className="rounded-full bg-[#E7A0CC]/30 px-3 py-1 text-[11px] font-bold text-[#E84797]">
              {points} نقطة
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
        <button
          type="button"
          onClick={async () => { await supabase.auth.signOut(); queryClient.clear(); navigate({ to: "/login", replace: true }); }}
          className="block w-full rounded-full border border-primary/20 bg-white/60 py-3 text-center text-sm font-bold text-primary"
        >
          تسجيل الخروج
        </button>
      </section>

      <BottomNav />
    </main>
  );
}
