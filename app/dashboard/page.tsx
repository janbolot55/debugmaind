"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import FearMapRadar from "@/components/fearmap/FearMapRadar";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";
import { defaultFearMap } from "@/lib/fear-map";
import type { DbUser, DbFearMap } from "@/lib/types";

const isDev = process.env.NODE_ENV === "development";

const MOCK_USER: DbUser = {
  id: "demo", username: "snow_leopard", avatar_url: null,
  xp: 2340, streak: 7, elo: 1185, level_score: 42,
  created_at: new Date().toISOString(),
};

const STATS = [
  { label: "Challenges", value: "47", color: "var(--dm-blue)",  glow: "rgba(74,158,255,0.25)",  icon: "◈" },
  { label: "Fixed",      value: "38", color: "var(--dm-green)", glow: "rgba(74,255,154,0.2)",   icon: "◆" },
  { label: "Avg Score",  value: "74%",color: "var(--kg-gold)",  glow: "rgba(245,197,24,0.25)",  icon: "◉" },
  { label: "Best Streak",value: "12d",color: "var(--kg-red)",   glow: "rgba(232,17,45,0.2)",    icon: "◎" },
];

export default function DashboardPage() {
  const [user, setUser]         = useState<DbUser | null>(null);
  const [fearData, setFearData] = useState<DbFearMap[]>(defaultFearMap());
  const [seeding, setSeeding]   = useState(false);
  const [seedMsg, setSeedMsg]   = useState<string | null>(null);

  const seedDatabase = async () => {
    setSeeding(true); setSeedMsg(null);
    try {
      const res  = await fetch("/api/seed", { method: "POST", headers: { "x-seed-key": "janbo-seed-2024" } });
      const data = await res.json();
      setSeedMsg(data.ok ? `✓ Seeded ${data.total} challenges` : `✗ ${data.error}`);
    } catch { setSeedMsg("✗ Network error"); }
    finally { setSeeding(false); }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) { setUser(MOCK_USER); return; }
        const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
        if (profile) setUser(profile as DbUser);
        const { data: fm } = await supabase.from("fear_map").select("*").eq("user_id", authUser.id);
        if (fm && fm.length > 0) setFearData(fm as DbFearMap[]);
      } catch { setUser(MOCK_USER); }
    };
    load();
  }, []);

  const profile    = user ?? MOCK_USER;
  const xpProgress = ((profile.xp % 1000) / 1000) * 100;
  const level      = Math.floor(profile.xp / 1000) + 1;
  const weakest    = [...fearData].sort((a, b) => a.confidence_score - b.confidence_score)[0];

  return (
    <main className="min-h-screen" style={{ background: "var(--dm-black)" }}>

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b"
        style={{ background: "rgba(6,8,22,0.92)", backdropFilter: "blur(16px)", borderColor: "var(--dm-border)" }}>

        <div className="flex items-center gap-2 select-none">
          <div className="relative flex items-center justify-center rounded-lg"
            style={{ width: 28, height: 22, background: "rgba(232,17,45,0.1)", border: "1px solid rgba(232,17,45,0.3)" }}>
            <motion.div className="flex gap-1 items-center">
              <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2.4, repeat: Infinity }} />
              <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2.4, repeat: Infinity, delay: 0.2 }} />
            </motion.div>
          </div>
          <span className="font-mono font-black text-sm tracking-tight">
            <span style={{ color: "var(--dm-text)" }}>JANBO</span>
            <span style={{ color: "var(--dm-muted)" }}>//</span>
            <span style={{ color: "var(--kg-red)" }}>DEBUGMIND</span>
          </span>
        </div>

        <nav className="flex items-center gap-6">
          {[["Train", "/train"], ["Squad", "/squad"], ["Profile", "/profile"]].map(([label, href]) => (
            <Link key={href} href={href}
              className="text-sm transition-colors hover:text-white hidden sm:block"
              style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
              {label}
            </Link>
          ))}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm cursor-pointer"
            style={{ background: "rgba(232,17,45,0.1)", border: "1px solid rgba(232,17,45,0.25)", color: "var(--kg-red)", fontFamily: "var(--font-display)" }}>
            {profile.username[0].toUpperCase()}
          </motion.div>
        </nav>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* ── Welcome ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs mb-1" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>WELCOME BACK</p>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.8rem", color: "var(--dm-text)", lineHeight: 0.95, letterSpacing: "0.03em" }}>
              {profile.username.toUpperCase()}
            </h1>
          </div>
          <div className="flex items-center gap-5">
            <div className="text-right hidden sm:block">
              <motion.p
                className="font-black"
                style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)", fontSize: "2rem", letterSpacing: "0.05em" }}
                animate={{ textShadow: ["0 0 8px rgba(245,197,24,0.2)", "0 0 20px rgba(245,197,24,0.6)", "0 0 8px rgba(245,197,24,0.2)"] }}
                transition={{ duration: 2.5, repeat: Infinity }}>
                {profile.streak}
              </motion.p>
              <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>day streak</p>
            </div>
          </div>
        </motion.div>

        {/* ── XP Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="dm-card p-5 mb-6">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded-md"
                style={{ background: "rgba(232,17,45,0.1)", color: "var(--kg-red)", border: "1px solid rgba(232,17,45,0.25)", fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>
                LVL {level}
              </span>
              <span className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                {1000 - (profile.xp % 1000)} XP to next level
              </span>
            </div>
            <span className="font-black text-sm" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)", letterSpacing: "0.05em" }}>
              {profile.xp.toLocaleString()} XP
            </span>
          </div>
          <div className="xp-bar h-2">
            <motion.div
              className="xp-bar-fill h-full"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1.6, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </div>
        </motion.div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {STATS.map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              whileHover={{ scale: 1.04, y: -3 }}
              className="dm-card p-5 text-center relative overflow-hidden cursor-default">
              <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity"
                style={{ background: `radial-gradient(ellipse at 50% 110%, ${s.glow}, transparent 65%)` }} />
              <motion.p
                className="font-black mb-1"
                style={{ color: s.color, fontFamily: "var(--font-display)", fontSize: "2.2rem", letterSpacing: "0.04em" }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, delay: i * 0.9 }}>
                {s.value}
              </motion.p>
              <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

          {/* Fear Map */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.22 }}
            className="dm-card p-6 md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>
                FEAR MAP
              </h2>
              <Link href="/profile" className="text-xs transition-colors hover:opacity-70"
                style={{ color: "var(--kg-red)", fontFamily: "var(--font-mono)" }}>
                Full view →
              </Link>
            </div>
            <FearMapRadar data={fearData} width={380} height={300} />
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.28 }}
            className="flex flex-col gap-4">

            {/* IRBIS insight */}
            <div className="dm-card p-5 flex-1 relative overflow-hidden border-glow-animated">
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(232,17,45,0.05), transparent 70%)" }} />
              <div className="relative z-10 flex flex-col items-center text-center gap-3">
                <JanbolotMascot size={90} state="idle" speaking={false} />
                <div>
                  <div className="flex items-center justify-center gap-1.5 mb-2">
                    <motion.div className="w-1.5 h-1 rounded-full" style={{ background: "var(--kg-red)" }}
                      animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} />
                    <motion.div className="w-1.5 h-1 rounded-full" style={{ background: "var(--kg-red)" }}
                      animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} />
                    <span className="font-black ml-1" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", fontSize: "0.9rem", letterSpacing: "0.1em" }}>
                      ИЛБИРС
                    </span>
                  </div>
                  {weakest && (
                    <p className="text-xs leading-relaxed" style={{ color: "var(--dm-text)", fontFamily: "var(--font-mono)" }}>
                      <span style={{ color: "var(--kg-red)" }}>
                        {weakest.bug_type.replace("_", " ")}
                      </span>
                      {" "}— твоя тень.{" "}
                      <span style={{ color: "var(--kg-gold)" }}>Встреть её сегодня.</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Next challenge */}
            <Link href="/train" className="block">
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="p-5 rounded-xl text-center cursor-pointer glow-red btn-kg-red"
                style={{ borderRadius: 12 }}>
                <p className="font-black text-lg mb-1" style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em", color: "white" }}>
                  NEXT CHALLENGE
                </p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-mono)" }}>
                  {weakest?.bug_type ?? "logic_error"} · beginner
                </p>
              </motion.div>
            </Link>

            {/* Squad */}
            <Link href="/squad" className="block">
              <motion.div
                whileHover={{ scale: 1.02, borderColor: "rgba(245,197,24,0.4)" }}
                className="p-5 rounded-xl text-center border transition-all"
                style={{ border: "1px solid var(--dm-border)", color: "var(--dm-text)" }}>
                <p className="font-black mb-1" style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", letterSpacing: "0.06em" }}>
                  SQUAD MODE
                </p>
                <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                  4 roles · 8 min timer
                </p>
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* Dev seed */}
        {isDev && (
          <div className="flex items-center gap-4 pb-8">
            <button onClick={seedDatabase} disabled={seeding}
              className="px-4 py-2 rounded-lg text-xs border transition-all hover:opacity-80 disabled:opacity-40"
              style={{ borderColor: "var(--dm-border)", color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
              {seeding ? "Seeding…" : "⚡ Seed Database"}
            </button>
            {seedMsg && (
              <span className="text-xs" style={{ color: seedMsg.startsWith("✓") ? "var(--dm-green)" : "var(--kg-red)", fontFamily: "var(--font-mono)" }}>
                {seedMsg}
              </span>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
