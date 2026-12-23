"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import SquadSession from "@/components/squad/SquadSession";
import Logo from "@/components/ui/Logo";
import type { SquadRole } from "@/lib/types";

type View = "lobby" | "matchmaking" | "session";

const ROLES: { id: SquadRole; label: string; desc: string; color: string; icon: string }[] = [
  { id: "reader",   label: "READER",   icon: "◈", color: "var(--dm-blue)",  desc: "Full code, read-only. Describes what the code does to the team." },
  { id: "analyst",  label: "ANALYST",  icon: "◉", color: "var(--dm-gold)",  desc: "Code + error output. Forms a hypothesis about the bug." },
  { id: "fixer",    label: "FIXER",    icon: "◆", color: "var(--dm-green)", desc: "Monaco editor only. No error output. Applies the fix." },
  { id: "verifier", label: "VERIFIER", icon: "◎", color: "var(--dm-red)",   desc: "Test results only. No code. Confirms or rejects the fix." },
];

export default function SquadPage() {
  const [view, setView] = useState<View>("lobby");
  const [selectedRole, setSelectedRole] = useState<SquadRole | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>("demo-user");
  const [username, setUsername] = useState("player");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUserId(user.id);
          const { data: profile } = await supabase
            .from("users").select("username").eq("id", user.id).single();
          if (profile) setUsername(profile.username);
        }
      } catch {
        // Supabase не настроен — работаем как гость
      }
    };
    load();
  }, []);

  const handleCreate = async () => {
    if (!selectedRole) { setError("Select a role first."); return; }
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/squad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", role: selectedRole }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setSessionId(data.session.id);
      setGeneratedCode(data.invite_code);
      setView("matchmaking");
    } catch {
      setError("Failed to create session.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!selectedRole) { setError("Select a role first."); return; }
    if (inviteCode.length < 6) { setError("Enter a 6-digit code."); return; }
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/squad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", role: selectedRole, invite_code: inviteCode }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setSessionId(data.session.id);
      setView("session");
    } catch {
      setError("Failed to join session.");
    } finally {
      setLoading(false);
    }
  };

  const handleSoloQueue = () => {
    if (!selectedRole) { setError("Select a role first."); return; }
    setView("matchmaking");
  };

  return (
    <main className="min-h-screen" style={{ background: "var(--dm-black)" }}>
      <header
        className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b"
        style={{
          background: "rgba(6, 8, 16, 0.9)",
          backdropFilter: "blur(12px)",
          borderColor: "var(--dm-border)",
        }}
      >
        <Logo size="sm" href="/dashboard" />
        <span className="font-mono text-sm font-bold" style={{ color: "var(--dm-text)" }}>
          SQUAD MODE
        </span>
        {view === "session" && sessionId && (
          <button
            onClick={() => { setView("lobby"); setSessionId(null); }}
            className="text-xs font-mono px-3 py-1.5 rounded-lg border transition-all"
            style={{ borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}
          >
            Leave session
          </button>
        )}
        {view !== "session" && (
          <span className="font-mono text-xs px-3 py-1 rounded-full"
            style={{
              background: "rgba(74, 255, 154, 0.12)",
              color: "var(--dm-green)",
              border: "1px solid rgba(74, 255, 154, 0.3)",
            }}>
            BETA
          </span>
        )}
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">

          {/* ── LOBBY ── */}
          {view === "lobby" && (
            <motion.div key="lobby"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="text-center mb-12">
                <h1 className="text-5xl font-black mb-4" style={{ color: "var(--dm-text)" }}>
                  4 Roles. <span className="text-gradient-blue">One Bug.</span>
                </h1>
                <p className="text-lg" style={{ color: "var(--dm-muted)" }}>
                  No one sees the full picture alone. Coordinate to win.
                </p>
              </div>

              {/* Выбор роли */}
              <p className="text-xs font-mono mb-3" style={{ color: "var(--dm-muted)" }}>
                1. CHOOSE YOUR ROLE
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {ROLES.map((role) => (
                  <motion.div key={role.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedRole(selectedRole === role.id ? null : role.id)}
                    className="dm-card p-5 cursor-pointer transition-all"
                    style={{
                      borderColor: selectedRole === role.id ? role.color : "var(--dm-border)",
                      background: selectedRole === role.id ? `${role.color}0d` : "var(--dm-card)",
                    }}>
                    <div className="flex items-start gap-3">
                      <span className="text-2xl mt-0.5" style={{ color: role.color }}>{role.icon}</span>
                      <div>
                        <p className="font-bold font-mono text-sm mb-1" style={{ color: role.color }}>
                          {role.label}
                        </p>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--dm-muted)" }}>
                          {role.desc}
                        </p>
                      </div>
                      {selectedRole === role.id && (
                        <span className="ml-auto text-xs font-mono" style={{ color: role.color }}>✓</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Ошибка */}
              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-sm font-mono mb-4 px-4 py-2 rounded-lg"
                  style={{
                    color: "var(--dm-red)",
                    background: "rgba(255,100,100,0.08)",
                    border: "1px solid rgba(255,100,100,0.2)",
                  }}>
                  {error}
                </motion.p>
              )}

              {/* Действия */}
              <p className="text-xs font-mono mb-3" style={{ color: "var(--dm-muted)" }}>
                2. JOIN OR CREATE
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {/* Solo queue */}
                <button onClick={handleSoloQueue} disabled={loading}
                  className="dm-card p-6 text-left transition-all hover:scale-[1.01] disabled:opacity-50">
                  <p className="font-bold text-lg mb-1" style={{ color: "var(--dm-text)" }}>Solo Queue</p>
                  <p className="text-sm mb-3" style={{ color: "var(--dm-muted)" }}>
                    Matched with 3 strangers at your level.
                  </p>
                  <p className="font-mono text-xs" style={{ color: "var(--dm-blue)" }}>
                    ELO-based matchmaking →
                  </p>
                </button>

                {/* Party queue */}
                <div className="dm-card p-6">
                  <p className="font-bold text-lg mb-1" style={{ color: "var(--dm-text)" }}>Party Queue</p>
                  <p className="text-sm mb-4" style={{ color: "var(--dm-muted)" }}>
                    Create or join with a 6-digit code.
                  </p>
                  <div className="flex gap-2 mb-3">
                    <input
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase().slice(0, 6))}
                      placeholder="JOIN CODE"
                      className="flex-1 px-3 py-2 rounded-lg text-sm font-mono outline-none"
                      style={{
                        background: "var(--dm-navy)",
                        border: "1px solid var(--dm-border)",
                        color: "var(--dm-text)",
                      }}
                    />
                    <button onClick={handleJoin} disabled={loading || inviteCode.length < 6}
                      className="px-4 py-2 rounded-lg font-bold text-sm disabled:opacity-40"
                      style={{ background: "var(--dm-blue)", color: "#000" }}>
                      Join
                    </button>
                  </div>
                  <button onClick={handleCreate} disabled={loading}
                    className="w-full py-2 rounded-lg text-sm font-mono border transition-all hover:opacity-80 disabled:opacity-40"
                    style={{ borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}>
                    Create new session →
                  </button>
                </div>
              </div>

              {/* Правила */}
              <div className="dm-card p-5">
                <p className="font-mono text-xs mb-3" style={{ color: "var(--dm-muted)" }}>RULES</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm" style={{ color: "var(--dm-muted)" }}>
                  {[
                    "⏱ 8 minutes per challenge",
                    "💬 Team chat: max 80 chars per message",
                    "🔒 No direct answers between roles",
                    "✅ All 4 must agree before submitting",
                    "◆ Win: XP shared equally + Team Streak",
                    "◉ Loss: ЖАНБОЛОТ gives one collective insight",
                  ].map((r) => <div key={r}>{r}</div>)}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── MATCHMAKING ── */}
          {view === "matchmaking" && (
            <motion.div key="mm"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
              <div className="text-center">
                <motion.div
                  animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 rounded-full border-2 mx-auto mb-6"
                  style={{ borderColor: "var(--dm-blue)", borderTopColor: "transparent" }}
                />
                <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--dm-text)" }}>
                  {generatedCode ? "Waiting for teammates..." : "Finding your squad..."}
                </h2>
                {generatedCode && (
                  <p className="font-mono text-3xl font-black mt-2" style={{ color: "var(--dm-blue)" }}>
                    {generatedCode}
                  </p>
                )}
                <p className="font-mono text-sm mt-2" style={{ color: "var(--dm-muted)" }}>
                  Share this code with your team
                </p>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {["YOU", "?", "?", "?"].map((s, i) => (
                  <div key={i}
                    className="w-16 h-16 rounded-xl flex items-center justify-center font-mono text-sm font-bold"
                    style={{
                      background: i === 0 ? "rgba(74, 158, 255, 0.15)" : "var(--dm-navy)",
                      border: `1px solid ${i === 0 ? "var(--dm-blue)" : "var(--dm-border)"}`,
                      color: i === 0 ? "var(--dm-blue)" : "var(--dm-muted)",
                    }}>
                    {s}
                  </div>
                ))}
              </div>

              {sessionId && (
                <button
                  onClick={() => setView("session")}
                  className="px-8 py-3 rounded-xl font-bold text-sm"
                  style={{ background: "var(--dm-green)", color: "#000" }}>
                  Start Now (solo) →
                </button>
              )}
              <button onClick={() => setView("lobby")}
                className="text-sm font-mono" style={{ color: "var(--dm-muted)" }}>
                Cancel
              </button>
            </motion.div>
          )}

          {/* ── SESSION ── */}
          {view === "session" && sessionId && (
            <motion.div key="session"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SquadSession
                sessionId={sessionId}
                userId={userId}
                username={username}
                myRole={selectedRole ?? "reader"}
                onExit={() => { setView("lobby"); setSessionId(null); }}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
}
