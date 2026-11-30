import { describe, it, expect } from "vitest";
import { parseBalance, formatBalanceInput } from "./financial-profile";

describe("balance input", () => {
  it("parses comma-formatted amounts", () => expect(parseBalance("2,500")).toBe(2500));
  it("parses Arabic digits", () => expect(parseBalance("٢٥٠٠")).toBe(2500));
  it("rejects empty and letters", () => {
    expect(parseBalance("")).toBeNull();
    expect(parseBalance("abc")).toBeNull();
  });
  it("rejects negative", () => expect(parseBalance("-5")).toBeNull());
  it("formats with commas", () => expect(formatBalanceInput("1234567")).toBe("1,234,567"));
});
