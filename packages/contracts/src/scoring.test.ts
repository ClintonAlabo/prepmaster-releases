import { describe, expect, it } from "vitest";
import { scoreFullExam, scorePractice, scoreSubject } from "./scoring.js";

describe("scoring (BR-E7, BR-E9)", () => {
  it("rounds English 45/60 to 75", () => {
    expect(scoreSubject(45, 60)).toBe(75);
  });

  it("rounds half-up for 25/40 (62.5 -> 63)", () => {
    expect(scoreSubject(25, 40)).toBe(63);
  });

  it("computes full exam total up to 400", () => {
    const result = scoreFullExam([
      { subject_id: "eng", name: "English Language", correct: 60, total: 60 },
      { subject_id: "mth", name: "Mathematics", correct: 40, total: 40 },
      { subject_id: "phy", name: "Physics", correct: 40, total: 40 },
      { subject_id: "chm", name: "Chemistry", correct: 40, total: 40 },
    ]);
    expect(result.total_score).toBe(400);
  });

  it("sums rounded subject scores", () => {
    const result = scoreFullExam([
      { subject_id: "eng", name: "English Language", correct: 45, total: 60 },
      { subject_id: "mth", name: "Mathematics", correct: 25, total: 40 },
      { subject_id: "phy", name: "Physics", correct: 20, total: 40 },
      { subject_id: "chm", name: "Chemistry", correct: 30, total: 40 },
    ]);
    expect(result.total_score).toBe(75 + 63 + 50 + 75);
  });

  it("scores practice as correct * 2 out of 50", () => {
    expect(scorePractice(37, 50)).toEqual({ correct: 37, total: 50, percentage: 74 });
  });
});
