import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { BugCategory } from "@/lib/types";

export interface BugTypeStat {
  bug_type: BugCategory;
  total: number;
  correct: number;
  accuracy: number;
  avg_score: number;
  avg_time_ms: number;
  trend: "up" | "down" | "flat";
}

export interface AnalyticsPayload {
  byBugType: BugTypeStat[];
  recentAttempts: {
    id: string;
    created_at: string;
    bug_type: BugCategory;
    fixed: boolean;
    reasoning_score: number;
    response_time_ms: number;
    xp_gained: number;
  }[];
  shadow: BugCategory | null;
  totalAttempts: number;
  totalXP: number;
  bestStreak: number;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => cookieStore.getAll(), setAll: (list) => list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

    // Pull all attempts for this user
    const { data: attempts } = await supabase
      .from("attempts")
      .select("id, created_at, bug_type, fixed, reasoning_score, response_time_ms, xp_gained")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200);

    if (!attempts || attempts.length === 0) {
      return NextResponse.json({
        byBugType: [], recentAttempts: [], shadow: null, totalAttempts: 0, totalXP: 0, bestStreak: 0,
      });
    }

    // Group by bug_type
    const grouped: Record<string, typeof attempts> = {};
    for (const a of attempts) {
      if (!grouped[a.bug_type]) grouped[a.bug_type] = [];
      grouped[a.bug_type].push(a);
    }

    const byBugType: BugTypeStat[] = Object.entries(grouped).map(([bt, rows]) => {
      const total   = rows.length;
      const correct = rows.filter(r => r.fixed).length;
      const scores  = rows.map(r => r.reasoning_score ?? 0);
      const times   = rows.map(r => r.response_time_ms ?? 0);

      // Trend: compare accuracy of most recent 5 vs previous 5
      const recent   = rows.slice(0, 5);
      const previous = rows.slice(5, 10);
      const recentAcc   = recent.filter(r => r.fixed).length / Math.max(recent.length, 1);
      const previousAcc = previous.length > 0 ? previous.filter(r => r.fixed).length / previous.length : recentAcc;
      const trend = recentAcc > previousAcc + 0.1 ? "up" : recentAcc < previousAcc - 0.1 ? "down" : "flat";

      return {
        bug_type: bt as BugCategory,
        total,
        correct,
        accuracy: Math.round((correct / total) * 100),
        avg_score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        avg_time_ms: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
        trend,
      };
    });

    // Shadow = bug type with lowest accuracy (min 2 attempts)
    const withEnough = byBugType.filter(b => b.total >= 2);
    const shadow = withEnough.length > 0
      ? withEnough.reduce((worst, b) => b.accuracy < worst.accuracy ? b : worst).bug_type
      : null;

    const totalXP = attempts.reduce((s, a) => s + (a.xp_gained ?? 0), 0);

    // Best streak: consecutive fixed attempts (descending order already)
    let bestStreak = 0, currentStreak = 0;
    for (const a of [...attempts].reverse()) {
      if (a.fixed) { currentStreak++; bestStreak = Math.max(bestStreak, currentStreak); }
      else currentStreak = 0;
    }

    return NextResponse.json({
      byBugType,
      recentAttempts: attempts.slice(0, 15),
      shadow,
      totalAttempts: attempts.length,
      totalXP,
      bestStreak,
    } satisfies AnalyticsPayload);

  } catch (err) {
    console.error("analytics error:", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
