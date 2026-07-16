import { Link } from "@tanstack/react-router";
import { LEVELS, type Level } from "@/lib/levels";

interface Props {
  currentLevelId: Level["id"];
  onLockedTap?: (id: Level["id"]) => void;
}

export function CardLevelsStrip({ currentLevelId }: Props) {
  const currentIndex = LEVELS.findIndex((l) => l.id === currentLevelId);

  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
      {LEVELS.map((lvl, i) => {
        const unlocked = i <= currentIndex;
        const isCurrent = i === currentIndex;
        return (
          <Link
            key={lvl.id}
            to="/levels/$level"
            params={{ level: lvl.id }}
            className="group relative shrink-0 snap-center"
          >
            <MiniLevelCard level={lvl} unlocked={unlocked} isCurrent={isCurrent} />
          </Link>
        );
      })}
    </div>
  );
}

function MiniLevelCard({
  level,
  unlocked,
  isCurrent,
}: {
  level: Level;
  unlocked: boolean;
  isCurrent: boolean;
}) {
  const isRoyal = level.id === "royal";
  const isDiamond = level.id === "diamond";
  const isPlatinum = level.id === "platinum";
  const darkText = isDiamond || isPlatinum || level.id === "sky" || level.id === "gold";

  return (
    <div className="relative">
      <div
        className="relative flex h-44 w-72 flex-col justify-between overflow-hidden rounded-3xl p-5 transition-transform duration-300 group-active:scale-[0.97]"
        style={{
          background: level.gradient,
          boxShadow: isRoyal
            ? "0 0 24px rgba(228, 193, 98, 0.55), 0 12px 40px -12px rgba(0, 26, 102, 0.6)"
            : isCurrent
              ? `0 0 22px ${level.color}66, 0 12px 30px -12px rgba(32,63,154,0.35)`
              : "0 10px 30px -14px rgba(32,63,154,0.25)",
          border: isRoyal
            ? "1px solid rgba(228, 193, 98, 0.7)"
            : "1px solid rgba(255,255,255,0.35)",
          filter: unlocked ? "none" : "grayscale(0.35) brightness(0.9)",
          opacity: unlocked ? 1 : 0.55,
        }}
      >
        {/* glass sheen */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(120deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 40%)",
          }}
        />
        {isRoyal && (
          <>
            <span className="absolute top-2 left-2 h-3 w-3 rounded-tl-lg border-t border-l border-[#E4C162]" />
            <span className="absolute top-2 right-2 h-3 w-3 rounded-tr-lg border-t border-r border-[#E4C162]" />
            <span className="absolute bottom-2 left-2 h-3 w-3 rounded-bl-lg border-b border-l border-[#E4C162]" />
            <span className="absolute bottom-2 right-2 h-3 w-3 rounded-br-lg border-b border-r border-[#E4C162]" />
          </>
        )}

        <div className="flex items-start justify-between">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-widest ${
              darkText ? "bg-white/50 text-[#203F9A]" : "bg-white/25 text-white"
            }`}
          >
            {level.english.toUpperCase()}
          </span>
          <div className={`text-right ${darkText ? "text-[#203F9A]" : "text-white"}`}>
            <p className="text-[10px] opacity-70">NAMAA · نماء</p>
            <p className="text-sm font-bold">{level.arabic}</p>
          </div>
        </div>

        <div className={`${darkText ? "text-[#203F9A]" : "text-white"}`}>
          {/* chip */}
          <div
            className="mb-3 h-7 w-10 rounded-md"
            style={{
              background:
                "linear-gradient(135deg, #E4C162 0%, #b98f2c 100%)",
              boxShadow: "inset 0 0 6px rgba(0,0,0,0.2)",
            }}
          />
          <p className="text-[11px] leading-snug opacity-80">
            {unlocked ? level.tagline : "استمر بالادخار لفتح البطاقة"}
          </p>
        </div>
      </div>

      {!unlocked && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-black/40 p-2 backdrop-blur-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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
    </div>
  );
}
