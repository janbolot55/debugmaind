"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { SquadRole, DbChallenge } from "@/lib/types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface ChatMessage {
  user_id: string;
  username: string;
  text: string;
  ts: number;
}

interface SquadSessionData {
  id: string;
  challenge: DbChallenge;
  roles_json: Record<string, SquadRole>;
  player1_id: string;
  player2_id: string | null;
  player3_id: string | null;
  player4_id: string | null;
  result: "pending" | "win" | "loss";
}

interface Props {
  sessionId: string;
  userId: string;
  username: string;
  myRole: SquadRole;
  onExit: () => void;
}

const TIMER_SECONDS = 8 * 60; // 8 минут

const ROLE_COLORS: Record<SquadRole, string> = {
  reader:   "var(--dm-blue)",
  analyst:  "var(--dm-gold)",
  fixer:    "var(--dm-green)",
  verifier: "var(--dm-red)",
};

export default function SquadSession({ sessionId, userId, username, myRole, onExit }: Props) {
  const [session, setSession] = useState<SquadSessionData | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [fixCode, setFixCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [testPassed, setTestPassed] = useState<boolean | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  // Ленивая инициализация — только если Supabase настроен
  const supabaseRef = useRef(isSupabaseConfigured() ? createClient() : null);

  // Загрузка сессии
  useEffect(() => {
    fetch(`/api/squad?session_id=${sessionId}`)
      .then((r) => r.json())
      .then(({ session: s }) => {
        if (s) {
          setSession(s as SquadSessionData);
          setFixCode(s.challenges?.code ?? "");
        }
      });
  }, [sessionId]);

  // Supabase Realtime — подписка на чат и обновления сессии
  useEffect(() => {
    if (!supabaseRef.current) return;
    const supabase = supabaseRef.current;
    const channel = supabase.channel(`squad:${sessionId}`, {
      config: { broadcast: { self: true } },
    });

    channel
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        setChat((prev) => [...prev, payload as ChatMessage]);
      })
      .on("broadcast", { event: "session_update" }, ({ payload }) => {
        setSession((prev) => prev ? { ...prev, ...(payload as Partial<SquadSessionData>) } : prev);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sessionId]);

  // Таймер
  useEffect(() => {
    if (!session || session.result !== "pending") return;
    const t = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [session]);

  // Скролл чата
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendChat = useCallback(() => {
    if (!chatInput.trim() || chatInput.length > 80) return;
    const msg: ChatMessage = { user_id: userId, username, text: chatInput.trim(), ts: Date.now() };
    supabaseRef.current?.channel(`squad:${sessionId}`).send({ type: "broadcast", event: "chat", payload: msg });
    setChatInput("");
  }, [chatInput, userId, username, sessionId]);

  const runTests = async () => {
    if (!session?.challenge) return;
    const res = await fetch("/api/run-tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: fixCode,
        language: session.challenge.language,
        test_cases: session.challenge.test_cases,
      }),
    });
    const data = await res.json();
    setTestPassed(data.passed);
    setTestOutput(data.output);
  };

  const submitFix = async () => {
    if (!agreed || submitting || !testPassed) return;
    setSubmitting(true);

    if (supabaseRef.current) {
      await supabaseRef.current
        .from("squad_sessions")
        .update({ result: "win" })
        .eq("id", sessionId);

      supabaseRef.current.channel(`squad:${sessionId}`).send({
        type: "broadcast",
        event: "session_update",
        payload: { result: "win" },
      });
    }
    // Обновляем локально если Supabase недоступен
    setSession((prev) => prev ? { ...prev, result: "win" } : prev);
    setSubmitting(false);
  };

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const timerRed = timeLeft < 60;

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="font-mono text-sm animate-pulse" style={{ color: "var(--dm-muted)" }}>
          Connecting to session...
        </div>
      </div>
    );
  }

  const challenge = session.challenge;
  const myColor = ROLE_COLORS[myRole];
  const lines = challenge.code.split("\n");

  return (
    <div className="flex flex-col gap-4 w-full max-w-5xl mx-auto">
      {/* Header сессии */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-3 py-1.5 rounded-full font-bold"
            style={{ background: `${myColor}20`, color: myColor, border: `1px solid ${myColor}40` }}>
            {myRole.toUpperCase()}
          </span>
          <span className="text-sm" style={{ color: "var(--dm-muted)" }}>
            {challenge.bug_type} · {challenge.difficulty}
          </span>
        </div>

        {/* Таймер */}
        <div className="flex items-center gap-2">
          <motion.span
            animate={timerRed ? { opacity: [1, 0.4, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
            className="font-mono text-2xl font-black"
            style={{ color: timerRed ? "var(--dm-red)" : "var(--dm-text)" }}
          >
            {minutes}:{seconds}
          </motion.span>
        </div>

        {/* Игроки */}
        <div className="flex items-center gap-2">
          {[session.player1_id, session.player2_id, session.player3_id, session.player4_id]
            .filter(Boolean)
            .map((pid, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  background: pid === userId ? "rgba(74, 158, 255, 0.2)" : "var(--dm-navy)",
                  border: `1px solid ${pid === userId ? "var(--dm-blue)" : "var(--dm-border)"}`,
                  color: pid === userId ? "var(--dm-blue)" : "var(--dm-muted)",
                }}
              >
                {Object.entries(session.roles_json).find(([k]) => k === pid)?.[1]?.[0]?.toUpperCase() ?? "?"}
              </div>
            ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Основная зона — зависит от роли */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* READER — полный код, read-only */}
          {myRole === "reader" && (
            <div className="dm-card overflow-hidden">
              <div className="px-4 py-3 border-b flex items-center gap-2"
                style={{ borderColor: "var(--dm-border)" }}>
                <span className="text-xs font-mono" style={{ color: "var(--dm-blue)" }}>
                  FULL CODE — READ ONLY
                </span>
              </div>
              <pre className="p-5 overflow-auto text-sm font-mono leading-relaxed"
                style={{ color: "var(--dm-text)", maxHeight: 400 }}>
                {lines.map((line, idx) => (
                  <div key={idx} className="flex gap-3">
                    <span style={{ color: "var(--dm-muted)", userSelect: "none", minWidth: 24, textAlign: "right" }}>
                      {idx + 1}
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
              </pre>
              <div className="px-4 py-3 border-t text-xs" style={{ borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}>
                Describe what this code does in chat. Do NOT mention specific lines.
              </div>
            </div>
          )}

          {/* ANALYST — код + заглушка output */}
          {myRole === "analyst" && (
            <div className="flex flex-col gap-4">
              <div className="dm-card overflow-hidden">
                <div className="px-4 py-3 border-b" style={{ borderColor: "var(--dm-border)" }}>
                  <span className="text-xs font-mono" style={{ color: "var(--dm-gold)" }}>
                    CODE + ERROR CONTEXT
                  </span>
                </div>
                <pre className="p-5 overflow-auto text-sm font-mono leading-relaxed"
                  style={{ color: "var(--dm-text)", maxHeight: 280 }}>
                  {challenge.code}
                </pre>
              </div>
              <div className="dm-card p-4">
                <p className="text-xs font-mono mb-2" style={{ color: "var(--dm-gold)" }}>
                  ERROR OUTPUT
                </p>
                <pre className="text-sm font-mono" style={{ color: "var(--dm-red)" }}>
                  TypeError: Cannot read properties of undefined{"\n"}
                  at line — unexpected result during execution{"\n"}
                  Hint: check the logic flow carefully
                </pre>
              </div>
            </div>
          )}

          {/* FIXER — Monaco, нет error output */}
          {myRole === "fixer" && (
            <div className="dm-card overflow-hidden">
              <div className="px-4 py-3 border-b flex items-center justify-between"
                style={{ borderColor: "var(--dm-border)" }}>
                <span className="text-xs font-mono" style={{ color: "var(--dm-green)" }}>
                  EDITOR — apply the fix
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={runTests}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold"
                    style={{ background: "var(--dm-blue)", color: "#000" }}
                  >
                    Run Tests
                  </button>
                </div>
              </div>
              <MonacoEditor
                height="280px"
                language={challenge.language}
                value={fixCode}
                onChange={(v) => setFixCode(v ?? "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  padding: { top: 12 },
                  scrollBeyondLastLine: false,
                  readOnly: session.result !== "pending",
                }}
              />
              {testOutput && (
                <div className="px-4 py-3 border-t font-mono text-xs"
                  style={{
                    borderColor: "var(--dm-border)",
                    color: testPassed ? "var(--dm-green)" : "var(--dm-red)",
                  }}>
                  <pre className="whitespace-pre-wrap">{testOutput}</pre>
                </div>
              )}
            </div>
          )}

          {/* VERIFIER — только результаты тестов */}
          {myRole === "verifier" && (
            <div className="dm-card p-6">
              <p className="text-xs font-mono mb-4" style={{ color: "var(--dm-red)" }}>
                TEST RESULTS — NO CODE VISIBLE
              </p>
              {testOutput ? (
                <pre className="font-mono text-sm whitespace-pre-wrap"
                  style={{ color: testPassed ? "var(--dm-green)" : "var(--dm-red)" }}>
                  {testOutput}
                </pre>
              ) : (
                <p className="text-sm" style={{ color: "var(--dm-muted)" }}>
                  Waiting for Fixer to run tests...
                </p>
              )}
              {testPassed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex items-center gap-3"
                >
                  <label className="flex items-center gap-2 cursor-pointer text-sm"
                    style={{ color: "var(--dm-text)" }}>
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="w-4 h-4"
                    />
                    I confirm the fix is correct
                  </label>
                  <button
                    onClick={submitFix}
                    disabled={!agreed || submitting}
                    className="px-5 py-2 rounded-lg font-bold text-sm disabled:opacity-40"
                    style={{ background: "var(--dm-green)", color: "#000" }}
                  >
                    Submit Fix →
                  </button>
                </motion.div>
              )}
            </div>
          )}

          {/* Win/Loss overlay */}
          <AnimatePresence>
            {session.result !== "pending" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="dm-card p-8 text-center"
                style={{
                  border: `1px solid ${session.result === "win" ? "var(--dm-green)" : "var(--dm-red)"}`,
                  background: session.result === "win"
                    ? "rgba(74, 255, 154, 0.07)"
                    : "rgba(255, 100, 100, 0.07)",
                }}
              >
                <p className="text-4xl font-black mb-3"
                  style={{ color: session.result === "win" ? "var(--dm-green)" : "var(--dm-red)" }}>
                  {session.result === "win" ? "SQUAD WINS" : "SQUAD LOSES"}
                </p>
                {session.result === "win"
                  ? <p style={{ color: "var(--dm-muted)" }}>+150 XP shared equally · Team Streak +1</p>
                  : <p style={{ color: "var(--dm-muted)" }}>ЖАНБОЛОТ will give you one collective insight.</p>}
                <button onClick={onExit} className="mt-6 px-6 py-2.5 rounded-xl font-bold text-sm"
                  style={{ background: "var(--dm-blue)", color: "#000" }}>
                  Back to Lobby
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Чат */}
        <div className="dm-card flex flex-col" style={{ height: 480 }}>
          <div className="px-4 py-3 border-b" style={{ borderColor: "var(--dm-border)" }}>
            <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
              TEAM CHAT · max 80 chars
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
            {chat.length === 0 && (
              <p className="text-xs font-mono text-center mt-4" style={{ color: "var(--dm-muted)" }}>
                No messages yet. Coordinate with your team.
              </p>
            )}
            {chat.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col gap-0.5 ${msg.user_id === userId ? "items-end" : "items-start"}`}
              >
                <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
                  {msg.username}
                </span>
                <div
                  className="px-3 py-2 rounded-xl text-sm max-w-[90%]"
                  style={{
                    background: msg.user_id === userId
                      ? "rgba(74, 158, 255, 0.18)"
                      : "var(--dm-navy)",
                    color: "var(--dm-text)",
                    border: "1px solid var(--dm-border)",
                  }}
                >
                  {msg.text}
                </div>
              </motion.div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="p-3 border-t flex gap-2" style={{ borderColor: "var(--dm-border)" }}>
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value.slice(0, 80))}
              onKeyDown={(e) => { if (e.key === "Enter") sendChat(); }}
              placeholder="Type... (80 chars max)"
              className="flex-1 px-3 py-2 rounded-lg text-xs font-mono outline-none"
              style={{
                background: "var(--dm-navy)",
                border: "1px solid var(--dm-border)",
                color: "var(--dm-text)",
              }}
            />
            <button
              onClick={sendChat}
              disabled={!chatInput.trim()}
              className="px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-40"
              style={{ background: "var(--dm-blue)", color: "#000" }}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
