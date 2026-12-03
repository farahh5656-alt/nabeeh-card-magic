import { useState } from "react";
import type { Level } from "@/lib/levels";

interface Props {
  level: Level;
  unlocked: boolean;
  isCurrent?: boolean;
  size?: "sm" | "lg";
  className?: string;
  holderName?: string;
  balance?: number | null;
}

export function PremiumBankCard({
  level,
  unlocked,
  isCurrent,
  size = "lg",
  className = "",
  holderName,
  balance,
}: Props) {
  const [showTip, setShowTip] = useState(false);
  const isRoyal = level.id === "royal";
  const isDiamond = level.id === "diamond";
  const darkText =
    isDiamond || level.id === "platinum" || level.id === "sky" || level.id === "gold";

  const height = size === "lg" ? "h-56" : "h-44";

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !unlocked && setShowTip((s) => !s)}
        className={`relative w-full overflow-hidden rounded-3xl p-6 text-right transition-transform duration-300 active:scale-[0.98] ${height}`}
        style={{
          background: level.gradient,
          boxShadow: isRoyal
            ? "0 0 18px rgba(228, 193, 98, 0.55), 0 20px 60px -20px rgba(0, 26, 102, 0.7)"
            : isCurrent
              ? `0 0 24px ${level.color}55, 0 20px 50px -20px rgba(32,63,154,0.4)`
              : "0 20px 50px -25px rgba(32,63,154,0.35)",
          border: isRoyal
            ? "1px solid rgba(228, 193, 98, 0.75)"
            : "1px solid rgba(255,255,255,0.4)",
          filter: unlocked ? "none" : "grayscale(0.4) brightness(0.9)",
          opacity: unlocked ? 1 : 0.6,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 45%)",
          }}
        />
        {isRoyal && (
          <>
            <span className="absolute top-3 left-3 h-4 w-4 rounded-tl-xl border-t-2 border-l-2 border-[#E4C162]" />
            <span className="absolute top-3 right-3 h-4 w-4 rounded-tr-xl border-t-2 border-r-2 border-[#E4C162]" />
            <span className="absolute bottom-3 left-3 h-4 w-4 rounded-bl-xl border-b-2 border-l-2 border-[#E4C162]" />
            <span className="absolute bottom-3 right-3 h-4 w-4 rounded-br-xl border-b-2 border-r-2 border-[#E4C162]" />
          </>
        )}
        {isDiamond && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 30%, rgba(148,194,218,0.35), transparent 40%), radial-gradient(circle at 80% 70%, rgba(200,220,240,0.4), transparent 45%)",
            }}
          />
        )}

        <div className={`relative flex h-full flex-col justify-between ${darkText ? "text-[#203F9A]" : "text-white"}`}>
          <div className="flex items-start justify-between">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.2em] ${
                darkText ? "bg-white/55 text-[#203F9A]" : "bg-white/25 text-white"
              }`}
            >
              {level.english.toUpperCase()}
            </span>
            <div className="text-right">
              <p className="text-[10px] opacity-70">NAMAA · نماء</p>
              <p className="text-lg font-bold">{level.arabic}</p>
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div
                className="mb-3 h-9 w-12 rounded-md"
                style={{
                  background: "linear-gradient(135deg, #E4C162 0%, #b98f2c 100%)",
                  boxShadow: "inset 0 0 8px rgba(0,0,0,0.25)",
                }}
              />
              <p className="text-[11px] opacity-80">•••• 4290</p>
            </div>
            <div className="text-left">
              <p className="text-[10px] opacity-70">الرصيد المتاح</p>
              <p className="text-xl font-bold tracking-tight">{balance == null ? "—" : `SAR ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
              <p className="mt-2 text-xs font-semibold">{holderName || "—"}</p>
            </div>
          </div>
        </div>

        {!unlocked && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="rounded-full bg-black/45 p-3 backdrop-blur-md">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 10V8a5 5 0 0110 0v2M6 10h12v10H6V10z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}
      </button>

      {showTip && !unlocked && (
        <div className="absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 animate-fade-in rounded-full bg-primary/95 px-4 py-1.5 text-[11px] font-medium text-white shadow-lg">
          استمر بالادخار لفتح البطاقة
        </div>
      )}
    </div>
  );
}
