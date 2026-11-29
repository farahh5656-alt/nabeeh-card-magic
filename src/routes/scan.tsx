import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AppHeader } from "@/components/NamaaLogo";
import { BottomNav } from "@/components/BottomNav";
import nabeeh from "@/assets/nabeeh.png";
import { analyzeProduct } from "@/lib/scan.functions";
import type { ScanResult } from "@/lib/budget";

export const Route = createFileRoute("/scan")({
  component: ScanPage,
  head: () => ({
    meta: [
      { title: "المسح الذكي | نماء" },
      { name: "description", content: "صوّر أي منتج بكاميرا جوالك ودع نَبيه يحلله حسب ميزانيتك." },
      { property: "og:title", content: "المسح الذكي | نماء" },
      { property: "og:description", content: "صوّر أي منتج بكاميرا جوالك ودع نَبيه يحلله حسب ميزانيتك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type Phase = "idle" | "starting" | "live" | "analyzing" | "done" | "error";

const VERDICT: Record<ScanResult["verdict"], { label: string; cls: string }> = {
  affordable: { label: "✅ مناسب لميزانيتك", cls: "bg-emerald-100 text-emerald-700" },
  affects_goals: { label: "⚠️ قد يؤثر على أهداف الادخار", cls: "bg-amber-100 text-amber-700" },
  over_budget: { label: "⛔ يتجاوز ميزانيتك", cls: "bg-red-100 text-red-700" },
  unknown: { label: "❔ نحتاج السعر للتقييم", cls: "bg-white/70 text-primary" },
};

function cameraError(e: unknown): string {
  const n = (e as { name?: string })?.name;
  if (n === "NotAllowedError" || n === "SecurityError") return "تم رفض الوصول للكاميرا. فعّل إذن الكاميرا من إعدادات المتصفح وجرب مرة ثانية.";
  if (n === "NotFoundError" || n === "OverconstrainedError") return "ما لقينا كاميرا في جهازك.";
  if (n === "NotReadableError") return "الكاميرا مستخدمة من تطبيق ثاني، سكّره وجرب.";
  return "تعذر تشغيل الكاميرا.";
}

function ScanPage() {
  const analyze = useServerFn(analyzeProduct);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [manualPrice, setManualPrice] = useState("");

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };
  useEffect(() => stop, []);

  const start = async () => {
    setError(""); setResult(null); setPhoto(null);
    if (!window.isSecureContext) { setError("الكاميرا تحتاج اتصال آمن (HTTPS)."); setPhase("error"); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setError("متصفحك لا يدعم الكاميرا."); setPhase("error"); return; }
    setPhase("starting");
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      } catch (e) {
        if ((e as { name?: string })?.name === "OverconstrainedError") stream = await navigator.mediaDevices.getUserMedia({ video: true });
        else throw e;
      }
      streamRef.current = stream;
      setPhase("live");
      requestAnimationFrame(() => {
        if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play(); }
      });
    } catch (e) { setError(cameraError(e)); setPhase("error"); }
  };

  const runAnalysis = async (img: string, price?: number) => {
    setPhase("analyzing"); setError("");
    try {
      const r = await analyze({ data: price ? { image: img, manualPrice: price } : { image: img } });
      if (r.ok) { setResult(r.result); setPhase("done"); } else { setError(r.error); setPhase("error"); }
    } catch { setError("صار خطأ بالاتصال، جرّب مرة ثانية."); setPhase("error"); }
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const scale = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    const img = c.toDataURL("image/jpeg", 0.85);
    stop(); setPhoto(img); void runAnalysis(img);
  };

  const live = phase === "live" || phase === "starting";

  return (
    <main className="min-h-screen pb-32">
      <AppHeader title="المسح الذكي" back="/home" />
      <section className="px-5">
        <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-[2rem] border border-white/60"
          style={{ background: "linear-gradient(135deg, rgba(148,194,218,0.35) 0%, rgba(232,71,151,0.15) 100%)" }}>
          {live && <video ref={videoRef} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />}
          {photo && !live && <img src={photo} alt="المنتج" className="absolute inset-0 h-full w-full object-cover" />}
          {["top-4 right-4 border-t-2 border-r-2", "top-4 left-4 border-t-2 border-l-2", "bottom-4 right-4 border-b-2 border-r-2", "bottom-4 left-4 border-b-2 border-l-2"].map((c) => (
            <span key={c} className={`absolute z-10 h-6 w-6 rounded-md border-[#E84797] ${c}`} />
          ))}
          {phase === "analyzing" && (
            <div className="absolute inset-x-8 z-10 h-1 rounded-full bg-[#E84797] shadow-[0_0_18px_#E84797]" style={{ animation: "scanline 1.4s ease-in-out infinite alternate" }} />
          )}
          {!live && !photo && (
            <div className="px-6 text-center">
              <p className="text-6xl">📸</p>
              <p className="mt-2 text-sm text-primary/70">{phase === "error" ? error : "اضغط ابدأ المسح لفتح الكاميرا"}</p>
            </div>
          )}
          {phase === "analyzing" && (
            <p className="absolute bottom-6 z-10 rounded-full bg-white/80 px-4 py-1.5 text-xs font-bold text-primary">نَبيه يحلل المنتج...</p>
          )}
        </div>

        {phase === "live" ? (
          <div className="mt-4 flex items-center gap-3">
            <button onClick={() => { stop(); setPhase("idle"); }} className="rounded-full glass px-5 py-4 text-sm font-bold text-primary">إلغاء</button>
            <button onClick={capture} className="flex-1 rounded-full py-4 text-sm font-bold text-white shadow-lg transition active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)" }}>⚪ التقط صورة المنتج</button>
          </div>
        ) : (
          <button onClick={start} disabled={phase === "starting" || phase === "analyzing"}
            className="mt-4 w-full rounded-full py-4 text-sm font-bold text-white shadow-lg transition active:scale-[0.98] disabled:opacity-70"
            style={{ background: "linear-gradient(135deg, #E84797 0%, #E7A0CC 100%)", boxShadow: "0 10px 30px -10px rgba(232,71,151,0.55)" }}>
            {phase === "analyzing" ? "..." : phase === "done" || phase === "error" ? "📷 امسح منتج آخر" : "📷 ابدأ المسح الآن"}
          </button>
        )}
        {phase === "error" && photo && <p className="mt-3 text-center text-xs text-red-600">{error}</p>}
      </section>

      {result && phase === "done" && (
        <section className="mt-6 animate-fade-in px-5">
          <div className="rounded-3xl glass p-5">
            <div className="flex items-start justify-between gap-3">
              <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${VERDICT[result.verdict].cls}`}>{VERDICT[result.verdict].label}</span>
              <div className="text-right">
                <p className="text-base font-bold text-primary">{result.identified ? result.productName : "ما قدرت أتعرف على المنتج"}</p>
                <p className="text-xs text-muted-foreground">
                  {result.price != null ? `SAR ${result.price}${result.priceSource === "estimate" ? " (سعر تقريبي)" : ""}` : "السعر غير متوفر"}
                  {" · "}{result.category === "need" ? "حاجة" : "كماليات"}
                </p>
              </div>
            </div>
            {result.identified && result.price == null && photo && (
              <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const p = Number(manualPrice); if (p > 0) void runAnalysis(photo, p); }}>
                <button className="rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground">حلّل</button>
                <input inputMode="decimal" value={manualPrice} onChange={(e) => setManualPrice(e.target.value)} placeholder="اكتب السعر بالريال"
                  className="flex-1 rounded-full bg-white/80 px-4 py-2.5 text-right text-sm text-primary focus:outline-none" />
              </form>
            )}
            <Row icon="📊" label="تأثيره على الميزانية" text={result.budgetImpact} />
            <Row icon="🎯" label="تأثيره على أهدافك" text={result.goalImpact} />
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/60 p-3">
              <img src={nabeeh} alt="نَبيه" className="h-10 w-10 rounded-full object-cover" />
              <p className="text-right text-xs leading-relaxed text-primary"><span className="font-bold text-[#E84797]">نَبيه:</span> {result.recommendation}</p>
            </div>
          </div>
        </section>
      )}

      <style>{`@keyframes scanline { from { top: 15%; } to { top: 85%; } }`}</style>
      <BottomNav />
    </main>
  );
}

function Row({ icon, label, text }: { icon: string; label: string; text: string }) {
  return (
    <div className="mt-4 rounded-2xl bg-white/50 p-3 text-right">
      <div className="flex items-center justify-end gap-1.5">
        <p className="text-[11px] font-bold text-primary">{label}</p>
        <span>{icon}</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-primary/80">{text}</p>
    </div>
  );
}
