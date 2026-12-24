/**
 * Scoring utilities (BR-E7, BR-E9).
 * Single source of truth used by server and tests (ARCHITECTURE.md §4).
 */

export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}

/**
 * BR-E7: Per subject score = round_half_up(correct / total * 100).
 * Example: English 45/60 -> 75; other subject 25/40 -> 62.5 -> 63.
 */
export function scoreSubject(correct: number, total: number): number {
  if (total <= 0) {
    throw new Error("Subject question total must be positive");
  }
  return roundHalfUp((correct / total) * 100);
}

export interface SubjectScoreInput {
  subject_id: string;
  name: string;
  correct: number;
  total: number;
}

export interface SubjectScoreResult extends SubjectScoreInput {
  score: number;
}

/**
 * BR-E7: Full exam total = sum of the 4 subject scores (max 400).
 */
export function scoreFullExam(subjects: SubjectScoreInput[]): {
  total_score: number;
  subject_scores: SubjectScoreResult[];
} {
  const subject_scores = subjects.map((subject) => ({
    ...subject,
    score: scoreSubject(subject.correct, subject.total),
  }));
  const total_score = subject_scores.reduce((sum, s) => sum + s.score, 0);
  return { total_score, subject_scores };
}

/**
 * BR-E9: Practice result = raw correct out of 50, percentage = correct * 2.
 */
export function scorePractice(correct: number, total = 50): {
  correct: number;
  total: number;
  percentage: number;
} {
  return {
    correct,
    total,
    percentage: total === 50 ? correct * 2 : roundHalfUp((correct / total) * 100),
  };
}
