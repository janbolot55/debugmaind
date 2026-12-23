"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useTrainStore } from "@/store/useTrainStore";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";
import type { DbChallenge, BugCategory } from "@/lib/types";

// Ghost records persisted in localStorage
interface GhostRecord {
  bug_type: BugCategory;
  best_time_ms: number;
  attempts: number;
  last_played: string;
}

const STORAGE_KEY = "ilbirs_ghost_records";

function loadRecords(): Record<BugCategory, GhostRecord> {
  if (typeof window === "undefined") return {} as Record<BugCategory, GhostRecord>;
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"); }
  catch { return {} as Record<BugCategory, GhostRecord>; }
}

function saveRecord(bug_type: BugCategory, time_ms: number) {
  const recs = loadRecords();
  const prev = recs[bug_type];
  recs[bug_type] = {
    bug_type,
    best_time_ms: prev ? Math.min(prev.best_time_ms, time_ms) : time_ms,
    attempts: (prev?.attempts ?? 0) + 1,
    last_played: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recs));
  return recs[bug_type];
}

function fmtMs(ms: number) {
  const s = ms / 1000;
  return s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : `${s.toFixed(1)}s`;
}

const DEMO: DbChallenge[] = [
  {
    id: "g1", code: `function isEven(n) {\n  return n % 2 === 1;\n}`, language: "javascript",
    bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "Условие возвращает true для нечётных.", test_cases: [],
  },
  {
    id: "g2", code: `function sum(arr) {\n  let t = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    t += arr[i];\n  }\n  return t;\n}`,
    language: "javascript", bug_line: 3, bug_type: "off_by_one", difficulty: "beginner",
    explanation: "<= вместо <", test_cases: [],
  },
  {
    id: "g3", code: `function getUser(users, id) {\n  const u = users.find(x => x.id === id);\n  return u.name;\n}`,
    language: "javascript", bug_line: 3, bug_type: "null_bug", difficulty: "beginner",
    explanation: "u может быть undefined", test_cases: [],
  },
];

type Phase = "select" | "racing" | "result";

export default function GhostPage() {
  const [records, setRecords]       = useState<Record<string, GhostRecord>>({});
  const [selectedBug, setSelectedBug] = useState<BugCategory | null>(null);
  const [challenge, setChallenge]   = useState<DbChallenge | null>(null);
  const [phase, setPhase]           = useState<Phase>("select");
  const [clickedLine, setClickedLine] = useState<number | null>(null);
  const [elapsed, setElapsed]       = useState(0);
  const [result, setResult]         = useState<{ won: boolean; time: number; ghost: number | null; diff: number } | null>(null);
  const startTime = useRef(0);
  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { setRecords(loadRecords()); }, []);

  const startRace = useCallback(async (bug: BugCategory) => {
    setSelectedBug(bug);
    setClickedLine(null);
    setElapsed(0);
    setResult(null);

    // Try API first
    try {
      const res = await fetch(`/api/challenges?difficulty=beginner&bug_type=${bug}`);
      const data = await res.json();
      if (data.challenge) { setChallenge(data.challenge); }
      else throw new Error("no challenge");
    } catch {
      const fallback = DEMO.find(d => d.bug_type === bug) ?? DEMO[0];
      setChallenge(fallback);
    }

    setPhase("racing");
    startTime.current = Date.now();
    timerRef.current = setInterval(() => setElapsed(Date.now() - startTime.current), 100);
  }, []);

  const handleLineClick = useCallback((line: number) => {
    if (phase !== "racing" || !challenge) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const timeTaken = Date.now() - startTime.current;
    const ghost     = records[challenge.bug_type]?.best_time_ms ?? null;
    const won       = ghost === null || timeTaken < ghost;
    const updated   = saveRecord(challenge.bug_type, timeTaken);

    setClickedLine(line);
    setRecords(loadRecords());
    setResult({ won, time: timeTaken, ghost, diff: ghost ? ghost - timeTaken : 0 });
    setPhase("result");

    // Update ghost record display
    void updated;
  }, [phase, challenge, records]);

  const BUG_TYPES: BugCategory[] = ["logic_error", "off_by_one", "null_bug", "state_bug", "flow_bug", "async_bug", "type_bug", "boundary_bug"];

  return (
    <main className="min-h-screen flex flex-col" style={{ background: "var(--dm-black)" }}>

      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b"
        style={{ background: "rgba(6,8,22,0.95)", backdropFilter: "blur(14px)", borderColor: "var(--dm-border)" }}>
        <Link href="/" className="font-mono text-xs font-black select-none">
          <span style={{ color: "var(--dm-muted)" }}>JANBO//</span>
          <span style={{ color: "var(--kg-red)" }}>DEBUGMIND</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-3 py-1.5 rounded-lg"
            style={{ background: "rgba(74,158,255,0.08)", border: "1px solid rgba(74,158,255,0.25)", color: "var(--dm-blue)" }}>
            РЕЖИМ ПРИЗРАКА
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
          <Link href="/train" className="hover:text-white transition-colors">Train</Link>
          <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
        </div>
      </header>

      <AnimatePresence mode="wait">

        {/* ── SELECT PHASE ── */}
        {phase === "select" && (
          <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex-1 max-w-3xl mx-auto w-full px-6 py-12">

            <div className="text-center mb-10">
              <div className="flex justify-center mb-6">
                <JanbolotMascot size={100} state="idle" />
              </div>
              <p className="text-xs mb-2" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>РЕЖИМ ПРИЗРАКА</p>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "3rem", color: "var(--dm-text)", letterSpacing: "0.04em", lineHeight: 0.95 }}>
                ГОНКА ПРОТИВ<br />
                <span className="text-gradient-fire">СЕБЯ ПРОШЛОГО</span>
              </h1>
              <p className="mt-4 text-sm max-w-md mx-auto" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                Найди строку с багом быстрее своего предыдущего рекорда.
                Только скорость. Никаких объяснений. Чистый инстинкт.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BUG_TYPES.map(bug => {
                const rec = records[bug];
                return (
                  <motion.button key={bug}
                    onClick={() => startRace(bug)}
                    whileHover={{ scale: 1.04, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    className="dm-card p-4 text-left cursor-pointer transition-all relative overflow-hidden"
                    style={{ borderColor: rec ? "rgba(74,158,255,0.3)" : "var(--dm-border)" }}>
                    {rec && <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(74,158,255,0.06), transparent 70%)" }} />}
                    <p className="text-sm font-mono mb-2 relative z-10" style={{ color: "var(--dm-text)" }}>
                      {bug.replace(/_/g, "_​")}
                    </p>
                    {rec ? (
                      <div className="relative z-10">
                        <p className="text-lg font-black" style={{ color: "var(--dm-blue)", fontFamily: "var(--font-display)" }}>
                          {fmtMs(rec.best_time_ms)}
                        </p>
                        <p className="text-[10px] font-mono" style={{ color: "var(--dm-muted)" }}>рекорд · {rec.attempts} поп.</p>
                      </div>
                    ) : (
                      <p className="text-xs font-mono relative z-10" style={{ color: "rgba(255,255,255,0.2)" }}>нет рекорда</p>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── RACING PHASE ── */}
        {phase === "racing" && challenge && (
          <motion.div key="racing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-6 py-8">

            {/* Race bar */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-mono mb-1" style={{ color: "var(--dm-muted)" }}>{challenge.bug_type}</p>
                <p className="text-sm font-mono" style={{ color: "var(--dm-text)" }}>Кликни на строку с багом</p>
              </div>
              <div className="text-right">
                <motion.p className="text-4xl font-black tabular-nums"
                  style={{ color: elapsed > 30_000 ? "var(--kg-red)" : "var(--dm-text)", fontFamily: "var(--font-display)" }}
                  animate={{ color: elapsed > 30_000 ? ["var(--kg-red)", "rgba(232,17,45,0.5)", "var(--kg-red)"] : "var(--dm-text)" }}
                  transition={{ duration: 0.5, repeat: elapsed > 30_000 ? Infinity : 0 }}>
                  {fmtMs(elapsed)}
                </motion.p>
                {records[challenge.bug_type] && (
                  <p className="text-xs font-mono" style={{ color: "var(--dm-blue)" }}>
                    призрак: {fmtMs(records[challenge.bug_type].best_time_ms)}
                  </p>
                )}
              </div>
            </div>

            {/* Ghost progress line (visual) */}
            {records[challenge.bug_type] && (
              <div className="mb-4 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
                {/* Player progress */}
                <motion.div className="h-full rounded-full absolute"
                  style={{ background: "var(--kg-red)", width: `${Math.min(100, (elapsed / records[challenge.bug_type].best_time_ms) * 100)}%` }} />
                {/* Ghost marker */}
                <div className="h-full rounded-full" style={{ background: "rgba(74,158,255,0.4)", width: `${Math.min(100, (elapsed / records[challenge.bug_type].best_time_ms) * 100)}%` }} />
              </div>
            )}

            {/* Code */}
            <div className="dm-card overflow-hidden flex-1">
              <div className="py-4" style={{ background: "rgba(4,6,16,0.6)" }}>
                {challenge.code.split("\n").map((line, idx) => {
                  const num = idx + 1;
                  return (
                    <div key={num} onClick={() => handleLineClick(num)}
                      className="flex items-start gap-0 group cursor-pointer transition-all"
                      style={{ borderLeft: "2px solid transparent" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(74,158,255,0.05)"; (e.currentTarget as HTMLElement).style.borderLeftColor = "rgba(74,158,255,0.4)"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.borderLeftColor = "transparent"; }}>
                      <span className="shrink-0 w-10 text-right pr-4 pt-0.5 text-xs select-none"
                        style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-mono)" }}>
                        {num}
                      </span>
                      <span className="flex-1 text-sm pr-6 py-0.5 whitespace-pre select-none"
                        style={{ color: "rgba(240,244,255,0.7)", fontFamily: "var(--font-mono)" }}>
                        {line || " "}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={() => { if (timerRef.current) clearInterval(timerRef.current); setPhase("select"); }}
              className="mt-4 text-xs font-mono transition-colors hover:text-white text-center"
              style={{ color: "var(--dm-muted)" }}>
              ← отмена
            </button>
          </motion.div>
        )}

        {/* ── RESULT PHASE ── */}
        {phase === "result" && result && challenge && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center px-6">
            <div className="max-w-md w-full dm-card p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px"
                style={{ background: result.won ? "linear-gradient(90deg, transparent, var(--kg-gold), transparent)" : "linear-gradient(90deg, transparent, var(--kg-red), transparent)" }} />

              <div className="flex justify-center mb-6">
                <JanbolotMascot size={96} state={result.won ? "victory" : "idle"} />
              </div>

              <h2 className="text-center mb-2" style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", color: result.won ? "var(--kg-gold)" : "var(--dm-text)", letterSpacing: "0.05em" }}>
                {result.won ? "НОВЫЙ РЕКОРД!" : "ПОПЫТКА"}
              </h2>

              <div className="flex items-center justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="text-4xl font-black" style={{ color: result.won ? "var(--kg-gold)" : "var(--dm-text)", fontFamily: "var(--font-display)" }}>
                    {fmtMs(result.time)}
                  </div>
                  <div className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>твоё время</div>
                </div>

                {result.ghost !== null && (
                  <>
                    <div className="text-2xl" style={{ color: result.won ? "var(--kg-gold)" : "var(--kg-red)" }}>
                      {result.won ? "←" : "→"}
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-black" style={{ color: "var(--dm-blue)", fontFamily: "var(--font-display)" }}>
                        {fmtMs(result.ghost)}
                      </div>
                      <div className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>призрак</div>
                    </div>
                  </>
                )}
              </div>

              {result.ghost !== null && (
                <p className="text-center text-sm mb-6" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                  {result.won
                    ? `Быстрее призрака на ${fmtMs(Math.abs(result.diff))}`
                    : `Медленнее призрака на ${fmtMs(Math.abs(result.diff))}`}
                </p>
              )}

              {/* Correct line reveal */}
              <div className="rounded-xl px-4 py-3 mb-6 text-center"
                style={{ background: clickedLine === challenge.bug_line ? "rgba(74,255,154,0.06)" : "rgba(232,17,45,0.06)",
                         border: `1px solid ${clickedLine === challenge.bug_line ? "rgba(74,255,154,0.3)" : "rgba(232,17,45,0.3)"}` }}>
                <p className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
                  {clickedLine === challenge.bug_line
                    ? <><span style={{ color: "var(--dm-green)" }}>✓</span> Верная строка — {challenge.bug_line}</>
                    : <><span style={{ color: "var(--kg-red)" }}>✗</span> Ты нажал {clickedLine}, баг на строке {challenge.bug_line}</>}
                </p>
              </div>

              <div className="flex gap-3">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => selectedBug && startRace(selectedBug)}
                  className="flex-1 py-3.5 rounded-xl font-black text-sm btn-kg-red"
                  style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>
                  ЕЩЁ РАЗ →
                </motion.button>
                <button onClick={() => setPhase("select")}
                  className="flex-1 py-3.5 rounded-xl font-black text-sm border transition-all hover:opacity-80"
                  style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em", borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}>
                  ВЫБОР ТИПА
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
