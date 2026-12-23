"use client";

import { useEffect, useRef, useCallback, useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTrainStore } from "@/store/useTrainStore";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";
import { computeNextDifficulty } from "@/lib/adaptive-difficulty";
import { computeMentalState, shouldShowBreak } from "@/lib/mental-state";
import MentalStateOverlay from "@/components/mental/MentalStateOverlay";
import SessionRecap from "@/components/train/SessionRecap";
import type { DbChallenge, Difficulty, BugCategory } from "@/lib/types";

// ─── Demo challenges (fallback when Supabase unavailable) ────────────────────
const DEMO: DbChallenge[] = [
  {
    id: "d1",
    code: `function isEven(n) {\n  return n % 2 === 1;\n}\n\nconsole.log(isEven(4)); // expected: true`,
    language: "javascript", bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "Условие возвращает true для нечётных чисел. Нужно сравнивать с 0.",
    test_cases: [{ input: "4", expected_output: "true", description: "Even" }, { input: "3", expected_output: "false", description: "Odd" }],
  },
  {
    id: "d2",
    code: `function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}\n\nconsole.log(sumArray([1, 2, 3])); // expected: 6`,
    language: "javascript", bug_line: 3, bug_type: "off_by_one", difficulty: "beginner",
    explanation: "Цикл <= вместо <. При i === arr.length возвращает undefined.",
    test_cases: [{ input: "[1,2,3]", expected_output: "6", description: "Sum" }],
  },
  {
    id: "d3",
    code: `function getUser(users, id) {\n  const user = users.find(u => u.id === id);\n  return user.name;\n}\n\nconsole.log(getUser([{id:1, name:"Alice"}], 2));`,
    language: "javascript", bug_line: 3, bug_type: "null_bug", difficulty: "beginner",
    explanation: "user может быть undefined. Нужна проверка перед .name.",
    test_cases: [{ input: "1", expected_output: "Alice", description: "Found" }],
  },
  {
    id: "d4",
    code: `function countDown(n) {\n  while (n > 0) {\n    console.log(n);\n  }\n  n--;\n}\n\ncountDown(3);`,
    language: "javascript", bug_line: 5, bug_type: "logic_error", difficulty: "intermediate",
    explanation: "n-- стоит после while — бесконечный цикл. Нужно n-- внутри цикла.",
    test_cases: [],
  },
  {
    id: "d5",
    code: `async function fetchData(url) {\n  const res = fetch(url);\n  const json = await res.json();\n  return json;\n}`,
    language: "javascript", bug_line: 2, bug_type: "async_bug", difficulty: "intermediate",
    explanation: "fetch() не awaited. res — Promise, у которого нет .json().",
    test_cases: [],
  },
];

// ─── Scoring helpers ─────────────────────────────────────────────────────────
function streakMultiplier(streak: number) {
  if (streak >= 6) return 2.0;
  if (streak >= 3) return 1.5;
  if (streak >= 1) return 1.2;
  return 1.0;
}

function speedBonus(ms: number) {
  return Math.max(0, Math.round(20 * Math.max(0, 1 - ms / 120_000)));
}

// Speed bonus only if line was correct — prevents rewarding random clicks
function calcXP(lineOk: boolean, score: number, fixOk: boolean, ms: number, streak: number) {
  if (!lineOk && score < 20 && !fixOk) return 0; // nothing correct at all → 0 XP
  const base  = (lineOk ? 30 : 0) + Math.round(score * 0.4) + (fixOk ? 30 : 0);
  const bonus = lineOk ? speedBonus(ms) : 0; // speed only matters if you found the right line
  return Math.round((base + bonus) * streakMultiplier(streak));
}

// Client-side gibberish detection before sending to AI
function isGibberish(text: string): boolean {
  const t = text.trim();
  if (t.length < 8) return true;
  // Ratio of unique characters — gibberish tends to have very low word count
  const words = t.split(/\s+/).filter(w => w.length > 1);
  if (words.length < 2) return true;
  // Detect keyboard mashing: >60% non-letter chars
  const letters = t.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, "").length;
  if (letters / t.length < 0.4) return true;
  return false;
}

function fmtTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ─── Difficulty badge color ──────────────────────────────────────────────────
const DIFF_COLOR: Record<string, string> = {
  beginner:     "rgba(74,255,154,0.8)",
  intermediate: "var(--kg-gold)",
  senior:       "var(--kg-red)",
};

const DIFF_BG: Record<string, string> = {
  beginner:     "rgba(74,255,154,0.08)",
  intermediate: "rgba(245,197,24,0.08)",
  senior:       "rgba(232,17,45,0.08)",
};

// ─── Score bar component ─────────────────────────────────────────────────────
function ScoreBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  return (
    <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${(value / max) * 100}%` }}
        transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
        className="h-full rounded-full"
        style={{ background: color }}
      />
    </div>
  );
}

// ─── Animated XP counter ─────────────────────────────────────────────────────
function XPCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.floor(target / 40));
    const t = setInterval(() => {
      start = Math.min(start + step, target);
      setDisplay(start);
      if (start >= target) clearInterval(t);
    }, 25);
    return () => clearInterval(t);
  }, [target]);
  return <>{display}</>;
}

// ─── Main page ───────────────────────────────────────────────────────────────
function TrainPage() {
  const {
    challenge, setChallenge,
    clickedLine, userExplanation, userFix,
    setClickedLine, setUserExplanation, setUserFix,
    submitting, submitted, result,
    setSubmitting, setResult,
    challengeStartTime,
    sessionXP, sessionStreak, sessionCorrect, sessionTotal,
    mentalState, setMentalState, setShowMentalBreak,
    sessionMetrics,
    advanceSession,
  } = useTrainStore();

  const searchParams = useSearchParams();
  const shadowBugType = searchParams.get("bug_type") as BugCategory | null;
  const isShadowMode  = !!shadowBugType;

  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showRecap, setShowRecap]     = useState(false);
  const [recapInsight, setRecapInsight] = useState("");
  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const difficulty    = useRef<Difficulty>("beginner");
  const recentScores  = useRef<number[]>([]);
  const seenIds       = useRef<string[]>([]);
  const mentalCount   = useRef(0);
  const saveInFlight  = useRef(false);
  const demoIdx       = useRef(0);
  const sessionBugResults = useRef<{ bug_type: BugCategory; correct: boolean }[]>([]);

  // ── Live timer ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (submitted) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() =>
      setElapsed(Date.now() - challengeStartTime), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [challengeStartTime, submitted]);

  useEffect(() => { setElapsed(0); }, [challenge]);

  // ── Load challenge ──────────────────────────────────────────────────────────
  const loadChallenge = useCallback(async (opts?: { difficulty: Difficulty; bugType?: string }) => {
    setLoading(true);
    try {
      const diff = opts?.difficulty ?? difficulty.current;
      const p = new URLSearchParams({ difficulty: diff });
      if (opts?.bugType) p.set("bug_type", opts.bugType);
      if (seenIds.current.length > 0) p.set("exclude", seenIds.current.slice(-20).join(","));

      const res  = await fetch(`/api/challenges?${p}`);
      const data = await res.json();
      if (data.challenge) {
        seenIds.current.push(data.challenge.id);
        setChallenge(data.challenge as DbChallenge);
        setLoading(false);
        return;
      }
    } catch { /* fallback */ }

    const demo = DEMO[demoIdx.current % DEMO.length];
    demoIdx.current++;
    setChallenge(demo);
    setLoading(false);
  }, [setChallenge]);

  useEffect(() => {
    if (!challenge) loadChallenge(shadowBugType ? { difficulty: "beginner", bugType: shadowBugType } : undefined);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge]);

  // ── Mental state check every 5 challenges ──────────────────────────────────
  useEffect(() => {
    const count = sessionMetrics.challenge_count;
    if (count > 0 && count % 5 === 0 && count !== mentalCount.current) {
      mentalCount.current = count;
      const r = computeMentalState(sessionMetrics);
      setMentalState(r.state);
      if (shouldShowBreak(r.state)) setShowMentalBreak(true);
    }
  }, [sessionMetrics, setMentalState, setShowMentalBreak]);

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (!challenge || !clickedLine || !userExplanation.trim() || !userFix.trim()) return;
    setSubmitting(true);

    const ms = Date.now() - challengeStartTime;

    // Client-side gibberish check — skip AI call, score 0 immediately
    if (isGibberish(userExplanation)) {
      setResult({
        ilbirsMessage: "Гора не слышит шума. Объясни своими словами — что именно сломано.",
        reasoningScore: 0,
        lineCorrect:    clickedLine === challenge.bug_line,
        fixPassed:      false,
        xpGained:       0,
        speedBonus:     0,
        timeTakenMs:    ms,
        streakMultiplier: streakMultiplier(sessionStreak),
      });
      sessionBugResults.current.push({ bug_type: challenge.bug_type, correct: false });
      return;
    }

    try {
      const [janRes, testRes] = await Promise.all([
        fetch("/api/janbolot", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buggy_code:       challenge.code,
            correct_line:     challenge.bug_line,
            bug_type:         challenge.bug_type,
            user_clicked_line: clickedLine,
            user_explanation: userExplanation,
            attempt_number:   1,
            user_level:       difficulty.current,
            mental_state:     mentalState,
            fear_map_snapshot: {},
          }),
        }),
        fetch("/api/run-tests", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: userFix, language: challenge.language, test_cases: challenge.test_cases }),
        }),
      ]);

      const jan   = await janRes.json();
      const tests = await testRes.json();

      const lineOk  = clickedLine === challenge.bug_line;
      const score   = jan.score   ?? 50;
      const fixOk   = tests.passed ?? false;
      const bonus   = speedBonus(ms);
      const mult    = streakMultiplier(sessionStreak);
      const shadowBonus = isShadowMode ? 2 : 1;
      const xp      = Math.round(calcXP(lineOk, score, fixOk, ms, sessionStreak) * shadowBonus);

      if (score !== null) recentScores.current = [...recentScores.current.slice(-4), score];
      sessionBugResults.current.push({ bug_type: challenge.bug_type, correct: lineOk && fixOk });

      setResult({
        ilbirsMessage:     jan.message ?? "Keep pushing.",
        reasoningScore:    score,
        lineCorrect:       lineOk,
        fixPassed:         fixOk,
        xpGained:          xp,
        speedBonus:        bonus,
        timeTakenMs:       ms,
        streakMultiplier:  mult,
      });

      // Fire-and-forget save
      if (!saveInFlight.current) {
        saveInFlight.current = true;
        fetch("/api/attempts", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            challenge_id:     challenge.id,
            clicked_line:     clickedLine,
            user_explanation: userExplanation,
            reasoning_score:  score,
            fixed:            fixOk,
            response_time_ms: ms,
            bug_type:         challenge.bug_type,
            xp_gained:        xp,
          }),
        }).finally(() => { saveInFlight.current = false; });
      }
    } catch {
      // API unavailable — don't guess quality, give 0 reasoning score
      const lineOk = clickedLine === challenge.bug_line;
      const xp     = calcXP(lineOk, 0, false, ms, sessionStreak);
      setResult({
        ilbirsMessage: "Нет соединения. Результат засчитан по строке и фиксу.",
        reasoningScore: 0, lineCorrect: lineOk, fixPassed: false,
        xpGained: xp, speedBonus: lineOk ? speedBonus(ms) : 0,
        timeTakenMs: ms, streakMultiplier: streakMultiplier(sessionStreak),
      });
    }
  }, [challenge, clickedLine, userExplanation, userFix, challengeStartTime, mentalState, sessionStreak, setSubmitting, setResult]);

  // ── Next challenge ──────────────────────────────────────────────────────────
  const handleNext = useCallback(async () => {
    if (!result) return;
    const correct = result.lineCorrect && result.fixPassed;
    advanceSession(result.xpGained, correct, result.timeTakenMs);

    // Show recap every 5 challenges
    const newTotal = sessionTotal + 1;
    if (newTotal > 0 && newTotal % 5 === 0) {
      const bugs = sessionBugResults.current;
      const bugGroups: Record<string, { total: number; correct: number }> = {};
      bugs.forEach(b => {
        if (!bugGroups[b.bug_type]) bugGroups[b.bug_type] = { total: 0, correct: 0 };
        bugGroups[b.bug_type].total++;
        if (b.correct) bugGroups[b.bug_type].correct++;
      });
      const sorted = Object.entries(bugGroups).sort((a, b) => (b[1].correct / b[1].total) - (a[1].correct / a[1].total));
      const bestBug  = sorted[0]?.[0];
      const worstBug = sorted[sorted.length - 1]?.[0];
      const overallAcc = bugs.filter(b => b.correct).length / bugs.length;

      const insights = [
        overallAcc >= 0.8 ? "Гора видит тебя. Ты движешься уверенно — оставайся здесь." : null,
        overallAcc < 0.4  ? `Паттерн ${worstBug?.replace(/_/g, " ")} ускользает от тебя. Он — твоя следующая цель.` : null,
        worstBug && overallAcc >= 0.4 && overallAcc < 0.8
          ? `Ты растёшь. Но ${worstBug?.replace(/_/g, " ")} — всё ещё твоя тень. Не отворачивайся.` : null,
      ].filter(Boolean)[0] ?? "Каждый паттерн — это след. Читай следы.";

      setRecapInsight(insights as string);
      setShowRecap(true);
      return;
    }

    const adapt = computeNextDifficulty({
      currentDifficulty: difficulty.current,
      recentScores:      recentScores.current,
      avgResponseTimeMs: sessionMetrics.response_time_ms.length
        ? sessionMetrics.response_time_ms.reduce((a, b) => a + b, 0) / sessionMetrics.response_time_ms.length
        : 20_000,
      errorRate:         sessionMetrics.error_rate,
      fearMapSnapshot:   {},
      challengeCount:    sessionMetrics.challenge_count,
    });

    difficulty.current = adapt.nextDifficulty;
    await loadChallenge({ difficulty: adapt.nextDifficulty, bugType: adapt.preferredBugType ?? undefined });
  }, [result, advanceSession, sessionMetrics, loadChallenge]);

  const canSubmit = !!clickedLine && userExplanation.trim().length > 5 && userFix.trim().length > 0 && !submitting;
  const accuracy  = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : null;
  const mult      = streakMultiplier(sessionStreak);

  // Build recap data
  const recapData = {
    challengeCount:  5,
    sessionXP,
    sessionStreak,
    accuracy:        sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0,
    avgTimeMs:       sessionMetrics.response_time_ms.length
      ? Math.round(sessionMetrics.response_time_ms.reduce((a, b) => a + b, 0) / sessionMetrics.response_time_ms.length)
      : 0,
    worstBugType: (() => {
      const groups: Record<string, { t: number; c: number }> = {};
      sessionBugResults.current.forEach(b => {
        if (!groups[b.bug_type]) groups[b.bug_type] = { t: 0, c: 0 };
        groups[b.bug_type].t++;
        if (b.correct) groups[b.bug_type].c++;
      });
      const sorted = Object.entries(groups).sort((a, b) => (a[1].c / a[1].t) - (b[1].c / b[1].t));
      return (sorted[0]?.[0] as BugCategory) ?? null;
    })(),
    bestBugType: (() => {
      const groups: Record<string, { t: number; c: number }> = {};
      sessionBugResults.current.forEach(b => {
        if (!groups[b.bug_type]) groups[b.bug_type] = { t: 0, c: 0 };
        groups[b.bug_type].t++;
        if (b.correct) groups[b.bug_type].c++;
      });
      const sorted = Object.entries(groups).sort((a, b) => (b[1].c / b[1].t) - (a[1].c / a[1].t));
      return (sorted[0]?.[0] as BugCategory) ?? null;
    })(),
    ilbirsInsight: recapInsight,
  };

  return (
    <main className="min-h-screen flex flex-col" style={{ background: "var(--dm-black)" }}>
      <MentalStateOverlay />
      <SessionRecap open={showRecap} data={recapData}
        onContinue={async () => {
          setShowRecap(false);
          sessionBugResults.current = [];
          const adapt = computeNextDifficulty({
            currentDifficulty: difficulty.current, recentScores: recentScores.current,
            avgResponseTimeMs: sessionMetrics.response_time_ms.length
              ? sessionMetrics.response_time_ms.reduce((a, b) => a + b, 0) / sessionMetrics.response_time_ms.length : 20_000,
            errorRate: sessionMetrics.error_rate, fearMapSnapshot: {}, challengeCount: sessionMetrics.challenge_count,
          });
          difficulty.current = adapt.nextDifficulty;
          await loadChallenge({ difficulty: adapt.nextDifficulty, bugType: adapt.preferredBugType ?? undefined });
        }} />

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 flex items-center gap-4 px-5 py-3 border-b"
        style={{ background: "rgba(6,8,22,0.95)", backdropFilter: "blur(14px)", borderColor: "var(--dm-border)" }}>

        {/* Logo */}
        <Link href="/" className="shrink-0 font-mono text-xs font-black tracking-tight select-none">
          <span style={{ color: "var(--dm-muted)" }}>JANBO//</span>
          <span style={{ color: "var(--kg-red)" }}>DEBUG</span>
        </Link>

        <div className="h-4 w-px" style={{ background: "var(--dm-border)" }} />

        {/* Shadow mode badge */}
        {isShadowMode && (
          <motion.div animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1.5, repeat: Infinity }}
            className="shrink-0 text-xs px-2.5 py-1 rounded-lg font-mono"
            style={{ background: "rgba(232,17,45,0.12)", border: "1px solid rgba(232,17,45,0.4)", color: "var(--kg-red)" }}>
            ◈ ТЕНЬ ×2 XP
          </motion.div>
        )}

        {/* Challenge meta */}
        {challenge && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs px-2 py-0.5 rounded"
              style={{ background: DIFF_BG[challenge.difficulty] ?? "transparent", color: DIFF_COLOR[challenge.difficulty] ?? "var(--dm-muted)", fontFamily: "var(--font-mono)", border: `1px solid ${DIFF_COLOR[challenge.difficulty] ?? "var(--dm-border)"}33` }}>
              {challenge.difficulty}
            </span>
            <span className="text-xs font-mono hidden sm:block" style={{ color: "var(--dm-muted)" }}>
              {challenge.bug_type}
            </span>
            <span className="text-xs font-mono" style={{ color: "var(--dm-border)" }}>·</span>
            <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
              #{sessionTotal + 1}
            </span>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Timer */}
        {!submitted && (
          <motion.div
            animate={{ color: elapsed > 90_000 ? "var(--kg-red)" : "var(--dm-muted)" }}
            className="font-mono text-sm tabular-nums"
            style={{ fontFamily: "var(--font-mono)", minWidth: 40 }}>
            {fmtTime(elapsed)}
          </motion.div>
        )}

        <div className="h-4 w-px" style={{ background: "var(--dm-border)" }} />

        {/* Session stats */}
        <div className="flex items-center gap-4">
          {/* XP */}
          <div className="flex flex-col items-center">
            <span className="text-xs font-black tabular-nums" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)", lineHeight: 1 }}>
              {sessionXP.toLocaleString()}
            </span>
            <span className="text-[9px]" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>XP</span>
          </div>

          {/* Streak */}
          {sessionStreak > 0 && (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center">
              <span className="text-xs font-black" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", lineHeight: 1 }}>
                {sessionStreak}× {mult >= 2 ? "🔥" : mult >= 1.5 ? "◉" : "◎"}
              </span>
              <span className="text-[9px]" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>STREAK</span>
            </motion.div>
          )}

          {/* Accuracy */}
          {accuracy !== null && (
            <div className="flex flex-col items-center hidden sm:flex">
              <span className="text-xs font-black tabular-nums" style={{ color: accuracy >= 70 ? "var(--dm-green)" : accuracy >= 40 ? "var(--kg-gold)" : "var(--kg-red)", fontFamily: "var(--font-display)", lineHeight: 1 }}>
                {accuracy}%
              </span>
              <span className="text-[9px]" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>ACC</span>
            </div>
          )}
        </div>

        <div className="h-4 w-px" style={{ background: "var(--dm-border)" }} />

        <Link href="/dashboard"
          className="text-xs font-mono px-3 py-1.5 rounded-lg border transition-all hover:opacity-80 shrink-0"
          style={{ borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}>
          ← Dashboard
        </Link>
      </header>

      {/* ── Loading state ── */}
      {(loading || !challenge) && (
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="font-mono text-sm"
            style={{ color: "var(--dm-muted)" }}>
            Loading challenge…
          </motion.div>
        </div>
      )}

      {/* ── Main arena ── */}
      {challenge && !loading && (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">

          {/* ── Left: Code panel ── */}
          <div className="lg:w-[56%] flex flex-col border-r" style={{ borderColor: "var(--dm-border)" }}>
            <div className="px-5 py-3 border-b flex items-center justify-between"
              style={{ borderColor: "var(--dm-border)" }}>
              <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
                {challenge.language} · найди баг
              </span>
              {clickedLine && !submitted && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs font-mono"
                  style={{ color: "var(--kg-red)" }}>
                  строка {clickedLine} выбрана
                </motion.span>
              )}
            </div>

            {/* Code */}
            <div className="flex-1 overflow-auto py-4" style={{ background: "rgba(4,6,16,0.6)" }}>
              {challenge.code.split("\n").map((line, idx) => {
                const num = idx + 1;
                const selected = clickedLine === num;
                const correct  = submitted && result && num === challenge.bug_line;
                const wrong    = submitted && result && selected && !result.lineCorrect;

                return (
                  <div
                    key={num}
                    onClick={() => !submitted && setClickedLine(num)}
                    className="flex items-start gap-0 group transition-all select-none"
                    style={{
                      cursor:     submitted ? "default" : "pointer",
                      background: selected
                        ? "rgba(232,17,45,0.1)"
                        : correct
                          ? "rgba(74,255,154,0.08)"
                          : "transparent",
                      borderLeft: selected
                        ? "2px solid var(--kg-red)"
                        : correct
                          ? "2px solid var(--dm-green)"
                          : wrong
                            ? "2px solid rgba(232,17,45,0.4)"
                            : "2px solid transparent",
                    }}
                  >
                    {/* Line number */}
                    <span className="shrink-0 w-10 text-right pr-4 pt-0.5 text-xs tabular-nums"
                      style={{
                        color: selected ? "var(--kg-red)" : correct ? "var(--dm-green)" : "rgba(255,255,255,0.2)",
                        fontFamily: "var(--font-mono)",
                      }}>
                      {num}
                    </span>

                    {/* Code line */}
                    <span
                      className="flex-1 text-sm pr-6 py-0.5 whitespace-pre"
                      style={{
                        color: selected
                          ? "var(--dm-text)"
                          : correct
                            ? "rgba(74,255,154,0.9)"
                            : "rgba(240,244,255,0.65)",
                        fontFamily: "var(--font-mono)",
                      }}>
                      {line || " "}
                    </span>

                    {/* Hover arrow (only before submit) */}
                    {!submitted && (
                      <span className="shrink-0 pr-3 pt-0.5 text-xs opacity-0 group-hover:opacity-40 transition-opacity"
                        style={{ color: "var(--kg-red)", fontFamily: "var(--font-mono)" }}>
                        ◄
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Right: Answer / Result panel ── */}
          <div className="lg:w-[44%] flex flex-col">

            <AnimatePresence mode="wait">

              {/* ── Answer form ── */}
              {!submitted && (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 flex flex-col p-5 gap-4 overflow-auto">

                  {/* Selected line display */}
                  <div className="rounded-lg px-4 py-3 text-xs font-mono"
                    style={{ background: "rgba(232,17,45,0.04)", border: `1px solid ${clickedLine ? "rgba(232,17,45,0.3)" : "var(--dm-border)"}` }}>
                    {clickedLine
                      ? <><span style={{ color: "var(--dm-muted)" }}>Выбрана строка </span><span style={{ color: "var(--kg-red)" }}>#{clickedLine}</span></>
                      : <span style={{ color: "rgba(255,255,255,0.25)" }}>← кликни на строку с багом</span>
                    }
                  </div>

                  {/* Explanation */}
                  <div className="flex flex-col gap-2 flex-1">
                    <label className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                      ЧТО СЛОМАНО И ПОЧЕМУ?
                    </label>
                    <textarea
                      value={userExplanation}
                      onChange={e => setUserExplanation(e.target.value)}
                      placeholder="Объясни логику бага своими словами…"
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg text-sm resize-none outline-none transition-all"
                      style={{
                        background: "rgba(6,8,22,0.8)",
                        border: "1px solid var(--dm-border)",
                        color: "var(--dm-text)",
                        fontFamily: "var(--font-mono)",
                      }}
                      onFocus={e => (e.target.style.borderColor = "var(--kg-red)")}
                      onBlur={e  => (e.target.style.borderColor = "var(--dm-border)")}
                    />
                  </div>

                  {/* Fix */}
                  <div className="flex flex-col gap-2 flex-1">
                    <label className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                      ТВОЙ ФИКС (напиши весь исправленный код)
                    </label>
                    <textarea
                      value={userFix}
                      onChange={e => setUserFix(e.target.value)}
                      placeholder={challenge.code}
                      rows={6}
                      className="w-full px-4 py-3 rounded-lg text-sm resize-none outline-none transition-all"
                      style={{
                        background: "rgba(4,6,16,0.9)",
                        border: "1px solid var(--dm-border)",
                        color: "rgba(74,255,154,0.85)",
                        fontFamily: "var(--font-mono)",
                      }}
                      onFocus={e => (e.target.style.borderColor = "var(--dm-green)")}
                      onBlur={e  => (e.target.style.borderColor = "var(--dm-border)")}
                    />
                  </div>

                  {/* Submit */}
                  <motion.button
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    whileHover={canSubmit ? { scale: 1.02 } : {}}
                    whileTap={canSubmit ? { scale: 0.97 } : {}}
                    className="w-full py-4 rounded-xl font-black text-base transition-all disabled:opacity-30 disabled:cursor-not-allowed btn-kg-red glow-red"
                    style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                    {submitting ? (
                      <motion.span
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}>
                        ИЛБИРС АНАЛИЗИРУЕТ…
                      </motion.span>
                    ) : "ПРОВЕРИТЬ →"}
                  </motion.button>
                </motion.div>
              )}

              {/* ── Result panel ── */}
              {submitted && result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex-1 flex flex-col p-5 gap-4 overflow-auto">

                  {/* ИЛБИРС message */}
                  <div className="flex items-start gap-4 rounded-xl p-4 border"
                    style={{ background: "rgba(232,17,45,0.04)", borderColor: "rgba(232,17,45,0.2)" }}>
                    <div className="shrink-0">
                      <JanbolotMascot size={64} state={result.lineCorrect && result.fixPassed ? "victory" : "idle"} />
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                        ИЛБИРС
                      </p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--dm-text)", fontFamily: "var(--font-mono)" }}>
                        {result.ilbirsMessage}
                      </p>
                    </div>
                  </div>

                  {/* Score breakdown */}
                  <div className="rounded-xl p-4 flex flex-col gap-3"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--dm-border)" }}>

                    {/* Line */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>Строка</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono" style={{ color: result.lineCorrect ? "var(--dm-green)" : "var(--kg-red)" }}>
                          {result.lineCorrect ? "✓ верно" : `✗ была ${challenge.bug_line}`}
                        </span>
                        <span className="text-xs font-black" style={{ color: result.lineCorrect ? "var(--dm-green)" : "var(--dm-muted)", fontFamily: "var(--font-display)" }}>
                          +{result.lineCorrect ? 30 : 0}
                        </span>
                      </div>
                    </div>
                    <ScoreBar value={result.lineCorrect ? 30 : 0} max={30} color="var(--dm-green)" />

                    {/* Explanation */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>Объяснение</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono" style={{ color: "var(--dm-text)" }}>
                          {result.reasoningScore}/100
                        </span>
                        <span className="text-xs font-black" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)" }}>
                          +{Math.round(result.reasoningScore * 0.4)}
                        </span>
                      </div>
                    </div>
                    <ScoreBar value={result.reasoningScore} max={100}
                      color={result.reasoningScore >= 70 ? "var(--kg-gold)" : result.reasoningScore >= 40 ? "rgba(245,197,24,0.5)" : "rgba(232,17,45,0.5)"} />

                    {/* Fix */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>Фикс</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono" style={{ color: result.fixPassed ? "var(--dm-green)" : "var(--kg-red)" }}>
                          {result.fixPassed ? "✓ тесты прошли" : "✗ тесты не прошли"}
                        </span>
                        <span className="text-xs font-black" style={{ color: result.fixPassed ? "var(--dm-green)" : "var(--dm-muted)", fontFamily: "var(--font-display)" }}>
                          +{result.fixPassed ? 30 : 0}
                        </span>
                      </div>
                    </div>
                    <ScoreBar value={result.fixPassed ? 30 : 0} max={30} color="var(--dm-blue)" />

                    <div className="h-px" style={{ background: "var(--dm-border)" }} />

                    {/* Speed + streak */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
                        Скорость ({fmtTime(result.timeTakenMs)})
                      </span>
                      <span className="text-xs font-black" style={{ color: "var(--dm-blue)", fontFamily: "var(--font-display)" }}>
                        +{result.speedBonus}
                      </span>
                    </div>

                    {result.streakMultiplier > 1 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
                          Множитель стрика
                        </span>
                        <span className="text-xs font-black" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)" }}>
                          ×{result.streakMultiplier.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Total XP */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 300 }}
                    className="rounded-xl p-4 text-center"
                    style={{
                      background: result.xpGained > 0 ? "rgba(245,197,24,0.06)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${result.xpGained > 0 ? "rgba(245,197,24,0.3)" : "var(--dm-border)"}`,
                    }}>
                    <p className="text-xs mb-1" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                      ИТОГО
                    </p>
                    <p className="font-black" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)", fontSize: "2.8rem", lineHeight: 1, letterSpacing: "0.04em" }}>
                      +<XPCounter target={result.xpGained} /> XP
                    </p>
                  </motion.div>

                  {/* Next button */}
                  <motion.button
                    onClick={handleNext}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-4 rounded-xl font-black text-base btn-kg-red glow-red"
                    style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                    СЛЕДУЮЩАЯ ЗАДАЧА →
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </main>
  );
}

export default function TrainPageWrapper() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--dm-black)" }}>
        <div className="text-center" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
          <div className="text-2xl mb-2" style={{ color: "var(--dm-cyan)" }}>◈</div>
          ЗАГРУЗКА...
        </div>
      </main>
    }>
      <TrainPage />
    </Suspense>
  );
}
