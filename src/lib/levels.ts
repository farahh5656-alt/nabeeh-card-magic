export type LevelId = "sky" | "sapphire" | "platinum" | "gold" | "diamond" | "royal";

export interface Level {
  id: LevelId;
  english: string;
  arabic: string;
  tagline: string;
  emoji?: string;
  color: string;
  gradient: string;
  requirement: string;
  benefits: string[];
  rewards: string[];
  minPoints: number;
}

export const LEVELS: Level[] = [
  {
    id: "sky",
    english: "Sky",
    arabic: "البداية",
    tagline: "كل رحلة مالية عظيمة تبدأ بخطوة.",
    color: "#94C2DA",
    gradient: "linear-gradient(135deg, #B7D6E7 0%, #94C2DA 60%, #6FA9C7 100%)",
    requirement: "افتح حسابك وابدأ أول ٧ أيام متتالية.",
    benefits: ["تحليل ذكي للمصروفات", "تنبيهات نَبيه اليومية", "أهداف ادخار أسبوعية"],
    rewards: ["شارة البداية", "١٠٠ نقطة ترحيبية"],
    minPoints: 0,
  },
  {
    id: "sapphire",
    english: "Sapphire",
    arabic: "التقدم",
    tagline: "كل خطوة تقرّبك من أهدافك.",
    color: "#4E7CB2",
    gradient: "linear-gradient(135deg, #6D97C8 0%, #4E7CB2 60%, #365E92 100%)",
    requirement: "أكمل ٣٠ يوم متتالية + هدف ادخار واحد.",
    benefits: ["تحديات أسبوعية بمكافآت", "تقارير شهرية مفصّلة", "أولوية في الردود"],
    rewards: ["كاش باك ١٪ على الفواتير", "٥٠٠ نقطة"],
    minPoints: 300,
  },
  {
    id: "platinum",
    english: "Platinum",
    arabic: "التميز",
    tagline: "قراراتك اليوم تصنع مستقبلًا أفضل.",
    color: "#D1D1D1",
    gradient: "linear-gradient(135deg, #F5F5F5 0%, #D1D1D1 55%, #A8A8A8 100%)",
    requirement: "٦٠ يوم متتالية + ٣ أهداف مكتملة.",
    benefits: ["استشارات نَبيه المتقدمة", "تخصيص كامل للميزانية", "حماية من المصاريف المفاجئة"],
    rewards: ["كاش باك ١.٥٪", "دخول التحديات الحصرية"],
    minPoints: 900,
  },
  {
    id: "gold",
    english: "Gold",
    arabic: "الإنجاز",
    tagline: "أنت تحصد نتائج التزامك.",
    color: "#E4C162",
    gradient: "linear-gradient(135deg, #F3D98A 0%, #E4C162 55%, #B99537 100%)",
    requirement: "٩٠ يوم + ٥ أهداف + ادخار ٥٠٠٠ ريال.",
    benefits: ["مدير مالي شخصي", "خطط استثمار مقترحة", "دعوات فعاليات نماء"],
    rewards: ["كاش باك ٢٪", "هدية سنوية"],
    minPoints: 1800,
  },
  {
    id: "diamond",
    english: "Diamond",
    arabic: "الصفوة",
    tagline: "أنت من القلة التي واصلت حتى وصلت.",
    emoji: "💎",
    color: "#FFFFFF",
    gradient:
      "linear-gradient(135deg, #FFFFFF 0%, #E8F1FA 45%, #C7DDF0 75%, #FFFFFF 100%)",
    requirement: "١٨٠ يوم + ١٠ أهداف + ادخار ١٥٠٠٠ ريال.",
    benefits: ["استشارات مالية مباشرة", "منتجات بنكية مميزة", "أولوية قصوى في الدعم"],
    rewards: ["كاش باك ٢.٥٪", "بطاقة ماسية فعلية"],
    minPoints: 3600,
  },
  {
    id: "royal",
    english: "Royal",
    arabic: "الملكي",
    tagline: "لقد بلغت أعلى رتبة في نماء.",
    emoji: "👑",
    color: "#203F9A",
    gradient: "linear-gradient(135deg, #203F9A 0%, #001A66 100%)",
    requirement: "٣٦٥ يوم متتالية + كل التحديات الملكية.",
    benefits: ["مستشار ملكي خاص", "وصول لكل المزايا", "برنامج مكافآت ملكي"],
    rewards: ["كاش باك ٣٪", "بطاقة نماء الملكية"],
    minPoints: 7200,
  },
];

export const currentUserPoints = 1240; // demo — user is Sapphire progressing to Platinum

export function getCurrentLevel(points: number = currentUserPoints): Level {
  let current = LEVELS[0];
  for (const lvl of LEVELS) if (points >= lvl.minPoints) current = lvl;
  return current;
}

export function getNextLevel(points: number = currentUserPoints): Level | null {
  return LEVELS.find((l) => l.minPoints > points) ?? null;
}

export function getProgress(points: number = currentUserPoints): number {
  const current = getCurrentLevel(points);
  const next = getNextLevel(points);
  if (!next) return 100;
  return Math.round(((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100);
}

export function getLevelById(id: string | undefined): Level {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;
}
