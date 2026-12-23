"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";
import type { BugCategory } from "@/lib/types";

interface RecapData {
  challengeCount: number;
  sessionXP: number;
  sessionStreak: number;
  accuracy: number;          // 0-100
  avgTimeMs: number;
  worstBugType: BugCategory | null;
  bestBugType:  BugCategory | null;
  ilbirsInsight: string;
}

interface Props {
  open: boolean;
  data: RecapData;
  onContinue: () => void;
}

function StatPill({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 rounded-xl"
      style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
      <span className="text-2xl font-black" style={{ color, fontFamily: "var(--font-display)", letterSpacing: "0.04em" }}>{value}</span>
      <span className="text-[10px] font-mono" style={{ color: "var(--dm-muted)" }}>{label}</span>
    </div>
  );
}

function fmtAvgTime(ms: number) {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

export default function SessionRecap({ open, data, onContinue }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: "rgba(4,6,16,0.92)", backdropFilter: "blur(20px)" }}>

          {/* Ambient glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(245,197,24,0.06), transparent 65%)" }} />

          <motion.div
            initial={{ scale: 0.92, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative z-10 w-full max-w-lg dm-card p-8 overflow-hidden">

            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: "linear-gradient(90deg, transparent, var(--kg-gold), var(--kg-red), transparent)" }} />

            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <JanbolotMascot size={72} state="victory" />
              <div>
                <p className="text-xs mb-1" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)", letterSpacing: "0.12em" }}>
                  РАЗБОР СЕССИИ · {data.challengeCount} ЗАДАЧ
                </p>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "var(--dm-text)", lineHeight: 1, letterSpacing: "0.04em" }}>
                  ОТЧЁТ ИЛБИРСА
                </h2>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2 mb-6">
              <StatPill label="XP" value={`+${data.sessionXP}`} color="var(--kg-gold)" />
              <StatPill label="Точность" value={`${data.accuracy}%`}
                color={data.accuracy >= 70 ? "var(--dm-green)" : data.accuracy >= 40 ? "var(--kg-gold)" : "var(--kg-red)"} />
              <StatPill label="Стрик" value={data.sessionStreak} color="var(--kg-red)" />
              <StatPill label="Среднее" value={fmtAvgTime(data.avgTimeMs)} color="var(--dm-blue)" />
            </div>

            {/* ИЛБИРС insight */}
            <div className="rounded-xl p-5 mb-5"
              style={{ background: "rgba(232,17,45,0.04)", border: "1px solid rgba(232,17,45,0.2)" }}>
              <p className="text-xs mb-2" style={{ color: "var(--kg-red)", fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }}>ИЛБИРС</p>
              <p className="text-sm leading-relaxed" style={{ color: "var(--dm-text)", fontFamily: "var(--font-mono)" }}>
                {data.ilbirsInsight}
              </p>
            </div>

            {/* Best / Worst */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {data.bestBugType && (
                <div className="rounded-xl px-4 py-3"
                  style={{ background: "rgba(74,255,154,0.04)", border: "1px solid rgba(74,255,154,0.2)" }}>
                  <p className="text-[10px] font-mono mb-1" style={{ color: "var(--dm-green)" }}>СИЛА СЕССИИ</p>
                  <p className="text-sm font-black" style={{ color: "var(--dm-text)", fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>
                    {data.bestBugType.replace(/_/g, " ").toUpperCase()}
                  </p>
                </div>
              )}
              {data.worstBugType && (
                <div className="rounded-xl px-4 py-3"
                  style={{ background: "rgba(232,17,45,0.04)", border: "1px solid rgba(232,17,45,0.2)" }}>
                  <p className="text-[10px] font-mono mb-1" style={{ color: "var(--kg-red)" }}>ТЕНЬ СЕССИИ</p>
                  <p className="text-sm font-black" style={{ color: "var(--dm-text)", fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>
                    {data.worstBugType.replace(/_/g, " ").toUpperCase()}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <motion.button
                onClick={onContinue}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3.5 rounded-xl font-black text-sm btn-kg-red glow-red"
                style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                ПРОДОЛЖИТЬ →
              </motion.button>
              <Link href="/profile"
                className="flex-1 py-3.5 rounded-xl font-black text-sm text-center transition-all hover:opacity-80 border"
                style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em", borderColor: "var(--dm-border)", color: "var(--dm-muted)" }}>
                МОЙ ПРОФИЛЬ
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
