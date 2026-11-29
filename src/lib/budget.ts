// User financial profile used by the Smart Scanner analysis (mirrors goals screen data).
export const USER_PROFILE = {
  name: "فرح فهد",
  monthlyIncome: 12000,
  monthlyBudget: 8000,
  spentThisMonth: 5400,
  discretionaryBudget: 1500,
  discretionarySpent: 980,
  habits: ["قهوة من المقهى بشكل متكرر", "طلبات مطاعم في نهاية الأسبوع", "اشتراكات تطبيقات"],
  goals: [
    { title: "سفر إلى اليابان", target: 18000, saved: 7200 },
    { title: "شراء سيارة جديدة", target: 90000, saved: 32000 },
  ],
};
export type ScanVerdict = "affordable" | "affects_goals" | "over_budget" | "unknown";
export interface ScanResult {
  identified: boolean;
  productName: string;
  category: "need" | "luxury";
  price: number | null;
  priceSource: "label" | "estimate" | "none";
  verdict: ScanVerdict;
  budgetImpact: string;
  goalImpact: string;
  recommendation: string;
}
