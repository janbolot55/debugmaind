import type { Difficulty, BugCategory, FearMapSnapshot } from "./types";

interface DifficultyInput {
  currentDifficulty: Difficulty;
  recentScores: number[];          // reasoning scores последних 5 сессий
  avgResponseTimeMs: number;
  errorRate: number;
  fearMapSnapshot: FearMapSnapshot;
  challengeCount: number;
}

interface DifficultyOutput {
  nextDifficulty: Difficulty;
  preferredBugType: BugCategory | null;
  reason: string;
}

const DIFFICULTY_ORDER: Difficulty[] = ["beginner", "intermediate", "senior"];

function nextLevel(d: Difficulty): Difficulty {
  const idx = DIFFICULTY_ORDER.indexOf(d);
  return DIFFICULTY_ORDER[Math.min(idx + 1, DIFFICULTY_ORDER.length - 1)];
}

function prevLevel(d: Difficulty): Difficulty {
  const idx = DIFFICULTY_ORDER.indexOf(d);
  return DIFFICULTY_ORDER[Math.max(idx - 1, 0)];
}

export function computeNextDifficulty(input: DifficultyInput): DifficultyOutput {
  const { currentDifficulty, recentScores, avgResponseTimeMs, errorRate, fearMapSnapshot } = input;

  if (recentScores.length < 3) {
    return { nextDifficulty: currentDifficulty, preferredBugType: null, reason: "not enough data" };
  }

  const avgScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
  const isFast = avgResponseTimeMs < 12_000;
  const isAccurate = errorRate < 0.25;

  // Повысить: быстро + высокий reasoning score
  if (avgScore >= 85 && isFast && isAccurate) {
    return {
      nextDifficulty: nextLevel(currentDifficulty),
      preferredBugType: weakestCategory(fearMapSnapshot),
      reason: "high performance — increasing difficulty",
    };
  }

  // Понизить: низкий score + много ошибок
  if (avgScore < 45 || errorRate > 0.6) {
    return {
      nextDifficulty: prevLevel(currentDifficulty),
      preferredBugType: weakestCategory(fearMapSnapshot),
      reason: "struggling — reducing difficulty, focusing on weakness",
    };
  }

  // Держать: направить на слабую категорию
  return {
    nextDifficulty: currentDifficulty,
    preferredBugType: weakestCategory(fearMapSnapshot),
    reason: "maintaining level — targeting fear category",
  };
}

function weakestCategory(snapshot: FearMapSnapshot): BugCategory | null {
  const entries = Object.entries(snapshot) as [BugCategory, number][];
  if (entries.length === 0) return null;
  return entries.sort((a, b) => a[1] - b[1])[0][0];
}
