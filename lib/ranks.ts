import type { DbFearMap } from "./types";

export type Rank = "scout" | "trainee" | "hunter" | "shadow_walker" | "ilbirs";

const RANK_DEFS = [
  { rank: "scout"        as Rank, title: "SCOUT",         titleRu: "СЛЕДОПЫТ",     color: "var(--dm-muted)",  minMastered: 0, minAvg: 0  },
  { rank: "trainee"      as Rank, title: "TRAINEE",        titleRu: "УЧЕНИК",       color: "var(--dm-blue)",   minMastered: 2, minAvg: 40 },
  { rank: "hunter"       as Rank, title: "HUNTER",         titleRu: "ОХОТНИК",      color: "var(--dm-green)",  minMastered: 4, minAvg: 55 },
  { rank: "shadow_walker"as Rank, title: "SHADOW WALKER",  titleRu: "ТЕНЕХОДЕЦ",    color: "var(--kg-gold)",   minMastered: 6, minAvg: 65 },
  { rank: "ilbirs"       as Rank, title: "ИЛБИРС",         titleRu: "ИЛБИРС",       color: "var(--kg-red)",    minMastered: 8, minAvg: 80 },
] as const;

export interface RankInfo {
  rank: Rank;
  title: string;
  titleRu: string;
  color: string;
  masteredCount: number;
  avgConfidence: number;
  nextRank: (typeof RANK_DEFS)[number] | null;
  progressToNext: number;
}

export function computeRank(fearData: DbFearMap[]): RankInfo {
  const mastered     = fearData.filter(f => f.confidence_score >= 70).length;
  const avgConf      = fearData.length
    ? Math.round(fearData.reduce((s, f) => s + f.confidence_score, 0) / fearData.length)
    : 0;

  let idx = 0;
  for (let i = RANK_DEFS.length - 1; i >= 0; i--) {
    if (mastered >= RANK_DEFS[i].minMastered && avgConf >= RANK_DEFS[i].minAvg) {
      idx = i; break;
    }
  }

  const current = RANK_DEFS[idx];
  const next    = RANK_DEFS[idx + 1] ?? null;

  let progress = 100;
  if (next) {
    const mp = next.minMastered > 0 ? Math.min(1, mastered / next.minMastered) : 1;
    const cp = next.minAvg > 0      ? Math.min(1, avgConf  / next.minAvg)      : 1;
    progress = Math.round(((mp + cp) / 2) * 100);
  }

  return {
    rank: current.rank, title: current.title, titleRu: current.titleRu, color: current.color,
    masteredCount: mastered, avgConfidence: avgConf,
    nextRank: next ? { ...next } : null,
    progressToNext: progress,
  };
}

export const RANK_DEFS_PUBLIC = RANK_DEFS;
