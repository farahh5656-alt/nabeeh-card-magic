import { describe, it, expect } from "vitest";
import { computeGoalProgress } from "./goals";

const goal = { id: "g1", emoji: "📱", title: "شراء جوال", target: 5000, created_at: "" };

describe("goal progress from linked decisions", () => {
  it("1,600 toward 5,000 leaves 3,400 at 32%", () => {
    const p = computeGoalProgress(goal, [{ goal_id: "g1", amount: 1600 }]);
    expect([p.saved, p.remaining, p.percent]).toEqual([1600, 3400, 32]);
  });
  it("ignores decisions linked to other goals or none", () => {
    const p = computeGoalProgress(goal, [{ goal_id: "g2", amount: 900 }, { goal_id: null, amount: 50 }]);
    expect(p.saved).toBe(0);
  });
});
