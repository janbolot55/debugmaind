import type { BugCategory, DbAttempt, DbFearMap } from "./types";

export const BUG_CATEGORIES: BugCategory[] = [
  "logic_error",
  "off_by_one",
  "state_bug",
  "flow_bug",
  "type_bug",
  "async_bug",
  "null_bug",
  "boundary_bug",
];

export function computeFearScore(
  attempts: Pick<DbAttempt, "reasoning_score" | "response_time_ms">[]
): number {
  if (attempts.length === 0) return 50;

  const avgScore = attempts.reduce((a, b) => a + b.reasoning_score, 0) / attempts.length;
  const avgTime = attempts.reduce((a, b) => a + b.response_time_ms, 0) / attempts.length;

  // Fear = обратный confidence, взвешенный на время
  const timeFactor = Math.min(1, avgTime / 30_000); // нормализуем к 30с
  const confidence = avgScore * (1 - timeFactor * 0.3);
  return Math.round(Math.max(0, Math.min(100, 100 - confidence)));
}

export function defaultFearMap(): DbFearMap[] {
  return BUG_CATEGORIES.map((bug_type) => ({
    user_id: "",
    bug_type,
    confidence_score: 50,
    fear_score: 50,
    avoidance_count: 0,
    updated_at: new Date().toISOString(),
  }));
}
