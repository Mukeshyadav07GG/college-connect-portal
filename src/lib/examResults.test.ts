import { describe, expect, it } from "vitest";
import { examTypeLabel, isValidExamMark, isValidPassingMark } from "./examResults";

describe("exam result rules", () => {
  it("accepts marks between zero and the configured maximum", () => {
    expect(isValidExamMark(75, 100)).toBe(true);
    expect(isValidExamMark(0, 100)).toBe(true);
  });

  it("rejects marks below zero or above the configured maximum", () => {
    expect(isValidExamMark(-1, 100)).toBe(false);
    expect(isValidExamMark(101, 100)).toBe(false);
  });

  it("keeps the configured passing mark within the exam maximum", () => {
    expect(isValidPassingMark(40, 100)).toBe(true);
    expect(isValidPassingMark(101, 100)).toBe(false);
  });

  it("formats added and existing exam types consistently", () => {
    expect(examTypeLabel("sessional1")).toBe("Sessional 1");
    expect(examTypeLabel("midterm")).toBe("Midterm");
  });
});