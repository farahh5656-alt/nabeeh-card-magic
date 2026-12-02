import { describe, it, expect } from "vitest";
import { sumDecisions } from "./decisions";

describe("decisions total", () => {
  it("adds every entry including repeats", () =>
    expect(sumDecisions([{ amount: 25 }, { amount: 25 }, { amount: 49.5 }])).toBe(99.5));
  it("is zero when empty", () => expect(sumDecisions([])).toBe(0));
});
