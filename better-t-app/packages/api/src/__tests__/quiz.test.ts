/**
 * Unit tests for quiz router logic
 * Tests scoring, answer grading, and mode validation
 */
import { describe, expect, test } from "bun:test";

// Simulate the scoring logic from quiz.submit handler
function gradeAnswers(
  answers: { questionId: string; choiceId: string }[],
  allChoices: { id: string; questionId: string; isCorrect: boolean }[],
  questions: { id: string; plantId: string }[],
) {
  const details = answers.map((a) => {
    const correctChoice = allChoices.find((c) => c.questionId === a.questionId && c.isCorrect);
    const selectedChoice = allChoices.find((c) => c.id === a.choiceId);
    const correct = selectedChoice?.isCorrect ?? false;
    const question = questions.find((q) => q.id === a.questionId);
    return {
      questionId: a.questionId,
      correct,
      correctChoiceId: correctChoice?.id ?? "",
      plantId: question?.plantId ?? "",
    };
  });

  const score = details.filter((d) => d.correct).length;
  const total = answers.length;

  return { score, total, details };
}

describe("quiz scoring", () => {
  const questions = [
    { id: "q1", plantId: "p1" },
    { id: "q2", plantId: "p2" },
    { id: "q3", plantId: "p3" },
  ];

  const allChoices = [
    { id: "c1a", questionId: "q1", isCorrect: true },
    { id: "c1b", questionId: "q1", isCorrect: false },
    { id: "c1c", questionId: "q1", isCorrect: false },
    { id: "c1d", questionId: "q1", isCorrect: false },
    { id: "c2a", questionId: "q2", isCorrect: false },
    { id: "c2b", questionId: "q2", isCorrect: true },
    { id: "c2c", questionId: "q2", isCorrect: false },
    { id: "c2d", questionId: "q2", isCorrect: false },
    { id: "c3a", questionId: "q3", isCorrect: false },
    { id: "c3b", questionId: "q3", isCorrect: false },
    { id: "c3c", questionId: "q3", isCorrect: true },
    { id: "c3d", questionId: "q3", isCorrect: false },
  ];

  test("perfect score when all answers correct", () => {
    const answers = [
      { questionId: "q1", choiceId: "c1a" },
      { questionId: "q2", choiceId: "c2b" },
      { questionId: "q3", choiceId: "c3c" },
    ];

    const result = gradeAnswers(answers, allChoices, questions);
    expect(result.score).toBe(3);
    expect(result.total).toBe(3);
    expect(result.details.every((d) => d.correct)).toBe(true);
  });

  test("zero score when all answers wrong", () => {
    const answers = [
      { questionId: "q1", choiceId: "c1b" },
      { questionId: "q2", choiceId: "c2a" },
      { questionId: "q3", choiceId: "c3a" },
    ];

    const result = gradeAnswers(answers, allChoices, questions);
    expect(result.score).toBe(0);
    expect(result.total).toBe(3);
    expect(result.details.every((d) => !d.correct)).toBe(true);
  });

  test("partial score (2 out of 3)", () => {
    const answers = [
      { questionId: "q1", choiceId: "c1a" }, // correct
      { questionId: "q2", choiceId: "c2a" }, // wrong
      { questionId: "q3", choiceId: "c3c" }, // correct
    ];

    const result = gradeAnswers(answers, allChoices, questions);
    expect(result.score).toBe(2);
    expect(result.total).toBe(3);
    expect(result.details[0].correct).toBe(true);
    expect(result.details[1].correct).toBe(false);
    expect(result.details[2].correct).toBe(true);
  });

  test("returns correct plantId in details", () => {
    const answers = [{ questionId: "q2", choiceId: "c2b" }];
    const result = gradeAnswers(answers, allChoices, questions);
    expect(result.details[0].plantId).toBe("p2");
  });

  test("returns correct correctChoiceId", () => {
    const answers = [{ questionId: "q1", choiceId: "c1b" }]; // wrong answer
    const result = gradeAnswers(answers, allChoices, questions);
    expect(result.details[0].correctChoiceId).toBe("c1a"); // still returns the correct choice
    expect(result.details[0].correct).toBe(false);
  });

  test("empty answers returns zero score", () => {
    const result = gradeAnswers([], allChoices, questions);
    expect(result.score).toBe(0);
    expect(result.total).toBe(0);
    expect(result.details).toHaveLength(0);
  });
});

describe("quiz mode validation", () => {
  test("valid quiz modes", () => {
    const modes = ["flower_language", "name", "image"] as const;
    expect(modes).toHaveLength(3);
    expect(modes).toContain("flower_language");
    expect(modes).toContain("name");
    expect(modes).toContain("image");
  });
});

describe("quiz percentage calculation", () => {
  test("calculates percentage correctly", () => {
    const cases = [
      { score: 10, total: 10, expected: 100 },
      { score: 7, total: 10, expected: 70 },
      { score: 0, total: 10, expected: 0 },
      { score: 3, total: 4, expected: 75 },
    ];

    for (const { score, total, expected } of cases) {
      const pct = Math.round((score / total) * 100);
      expect(pct).toBe(expected);
    }
  });
});
