"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import FearMapRadar from "@/components/fearmap/FearMapRadar";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";
import { defaultFearMap } from "@/lib/fear-map";
import { computeRank, RANK_DEFS_PUBLIC } from "@/lib/ranks";
import type { DbUser, DbFearMap, BugCategory } from "@/lib/types";
import type { AnalyticsPayload } from "@/app/api/analytics/route";

const MOCK_USER: DbUser = {
  id: "demo", username: "snow_leopard", avatar_url: null,
  xp: 2340, streak: 7, elo: 1185, level_score: 42,
  created_at: new Date().toISOString(),
};

const BUG_LABELS: Record<BugCategory, string> = {
  logic_error: "Логика",   off_by_one: "Off-by-one",  state_bug:    "Состояние",  flow_bug:     "Поток",
  type_bug:    "Типы",     async_bug:  "Асинхр.",      null_bug:     "Null/Undef", boundary_bug: "Границы",
};

function fmtMs(ms: number) {
  return ms < 60_000 ? `${Math.round(ms / 1000)}s` : `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`;
}

function TrendArrow({ trend }: { trend: "up" | "down" | "flat" }) {
  return trend === "up"
    ? <span style={{ color: "var(--dm-green)" }}>↑</span>
    : trend === "down"
      ? <span style={{ color: "var(--kg-red)" }}>↓</span>
      : <span style={{ color: "var(--dm-muted)" }}>—</span>;
}

function RankPath({ currentRank }: { currentRank: string }) {
  const currentIdx = RANK_DEFS_PUBLIC.findIndex(x => x.rank === currentRank);
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {RANK_DEFS_PUBLIC.map((r, i) => (
        <div key={r.rank} className="flex items-center gap-1">
          <div className="flex flex-col items-center gap-1">
            <div className="w-2 h-2 rounded-full transition-all"
              style={{ background: i === currentIdx ? r.color : i < currentIdx ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.1)" }} />
            <span className="text-[9px] font-mono"
              style={{ color: i === currentIdx ? r.color : i < currentIdx ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.18)" }}>
              {r.titleRu}
            </span>
          </div>
          {i < RANK_DEFS_PUBLIC.length - 1 && (
            <div className="w-8 h-px mb-4" style={{ background: i < currentIdx ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.07)" }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const [user, setUser]           = useState<DbUser | null>(null);
  const [fearData, setFearData]   = useState<DbFearMap[]>(defaultFearMap());
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState<"overview" | "history">("overview");

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) { setUser(MOCK_USER); setLoading(false); return; }

        const [profileRes, fearRes] = await Promise.all([
          supabase.from("users").select("*").eq("id", authUser.id).single(),
          supabase.from("fear_map").select("*").eq("user_id", authUser.id),
        ]);
        if (profileRes.data) setUser(profileRes.data as DbUser);
        if (fearRes.data?.length) setFearData(fearRes.data as DbFearMap[]);

        const ar = await fetch("/api/analytics");
        if (ar.ok) setAnalytics(await ar.json());
      } catch { setUser(MOCK_USER); }
      finally  { setLoading(false); }
    };
    load();
  }, []);

  const profile    = user ?? MOCK_USER;
  const rank       = computeRank(fearData);
  const level      = Math.floor(profile.xp / 1000) + 1;
  const xpProgress = ((profile.xp % 1000) / 1000) * 100;
  const shadow     = analytics?.shadow
    ?? (fearData.length ? [...fearData].sort((a, b) => a.confidence_score - b.confidence_score)[0].bug_type : null);

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: "var(--dm-black)" }}>
      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }}
        className="font-mono text-sm" style={{ color: "var(--dm-muted)" }}>Загрузка…</motion.div>
    </main>
  );

  return (
    <main className="min-h-screen" style={{ background: "var(--dm-black)" }}>

      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b"
        style={{ background: "rgba(6,8,22,0.94)", backdropFilter: "blur(16px)", borderColor: "var(--dm-border)" }}>
        <Link href="/dashboard" className="font-mono text-xs font-black tracking-tight select-none">
          <span style={{ color: "var(--dm-muted)" }}>JANBO//</span>
          <span style={{ color: "var(--kg-red)" }}>DEBUGMIND</span>
        </Link>
        <nav className="flex items-center gap-5 text-xs font-mono" style={{ color: "var(--dm-muted)" }}>
          <Link href="/train"     className="hover:text-white transition-colors">Train</Link>
          <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
        </nav>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* ── Passport Hero ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="dm-card p-8 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at 0% 50%, rgba(232,17,45,0.06), transparent 60%)" }} />
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: "linear-gradient(90deg, var(--kg-red), var(--kg-gold), transparent)" }} />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Avatar */}
            <div className="shrink-0 flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-black text-3xl relative"
                style={{ background: "rgba(232,17,45,0.1)", border: "2px solid rgba(232,17,45,0.3)", color: "var(--kg-red)", fontFamily: "var(--font-display)" }}>
                {profile.username[0].toUpperCase()}
                <motion.div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 flex items-center justify-center"
                  style={{ background: "var(--dm-black)", borderColor: "var(--kg-red)" }}
                  animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2.5, repeat: Infinity }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }} />
                </motion.div>
              </div>
              <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>ELO {profile.elo}</span>
            </div>

            {/* Identity */}
            <div className="flex-1 text-center md:text-left">
              <p className="text-xs mb-1" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>DEBUGGING PASSPORT</p>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", color: "var(--dm-text)", lineHeight: 0.95, letterSpacing: "0.03em" }}>
                {profile.username.toUpperCase()}
              </h1>
              <div className="flex items-center gap-3 mt-3 justify-center md:justify-start flex-wrap">
                <motion.span className="px-3 py-1 rounded-lg text-sm font-black"
                  style={{ background: `${rank.color}18`, border: `1px solid ${rank.color}50`, color: rank.color, fontFamily: "var(--font-display)", letterSpacing: "0.1em" }}
                  animate={{ boxShadow: [`0 0 0 ${rank.color}00`, `0 0 16px ${rank.color}40`, `0 0 0 ${rank.color}00`] }}
                  transition={{ duration: 3, repeat: Infinity }}>
                  {rank.title}
                </motion.span>
                <span className="text-sm font-mono" style={{ color: "var(--dm-muted)" }}>
                  LVL {level} · {profile.streak}d streak
                </span>
              </div>
              <div className="mt-4 max-w-sm mx-auto md:mx-0">
                <div className="flex justify-between text-xs mb-1" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                  <span>{profile.xp.toLocaleString()} XP</span>
                  <span>{1000 - (profile.xp % 1000)} до LVL {level + 1}</span>
                </div>
                <div className="xp-bar h-2">
                  <motion.div className="xp-bar-fill h-full" initial={{ width: 0 }}
                    animate={{ width: `${xpProgress}%` }}
                    transition={{ duration: 1.4, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }} />
                </div>
              </div>
              <div className="mt-5"><RankPath currentRank={rank.rank} /></div>
            </div>

            {/* Quick stats */}
            <div className="flex flex-row md:flex-col gap-5 shrink-0">
              {[
                { label: "Попыток",  value: analytics?.totalAttempts ?? "—",        color: "var(--dm-blue)"  },
                { label: "Освоено",  value: `${rank.masteredCount}/8`,               color: "var(--kg-gold)" },
                { label: "Рекорд",   value: analytics?.bestStreak ?? profile.streak, color: "var(--kg-red)"  },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <div className="font-black text-2xl" style={{ color: s.color, fontFamily: "var(--font-display)", letterSpacing: "0.04em" }}>{String(s.value)}</div>
                  <div className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Rank progress */}
          {rank.nextRank && (
            <div className="relative z-10 mt-6 pt-5 border-t" style={{ borderColor: "var(--dm-border)" }}>
              <div className="flex justify-between text-xs mb-2" style={{ fontFamily: "var(--font-mono)" }}>
                <span style={{ color: "var(--dm-muted)" }}>
                  До ранга <span style={{ color: rank.nextRank.color }}>{rank.nextRank.titleRu}</span>
                </span>
                <span style={{ color: "var(--dm-muted)" }}>{rank.progressToNext}%</span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${rank.progressToNext}%` }}
                  transition={{ duration: 1.2, delay: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                  className="h-full rounded-full" style={{ background: rank.nextRank.color }} />
              </div>
              <p className="text-xs mt-1.5" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                Нужно: {rank.nextRank.minMastered} освоенных типов · средняя уверенность ≥ {rank.nextRank.minAvg}%
              </p>
            </div>
          )}
        </motion.div>

        {/* ── Shadow ── */}
        {shadow && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="mb-6 rounded-2xl p-6 relative overflow-hidden border"
            style={{ background: "rgba(232,17,45,0.04)", borderColor: "rgba(232,17,45,0.25)" }}>
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(ellipse at 100% 50%, rgba(232,17,45,0.08), transparent 60%)" }} />
            <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="shrink-0"><JanbolotMascot size={80} state="idle" speaking /></div>
              <div className="flex-1 text-center md:text-left">
                <p className="text-xs mb-1" style={{ color: "var(--kg-red)", fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>◈ ТВОЯ ТЕНЬ</p>
                <h2 className="mb-2" style={{ fontFamily: "var(--font-display)", fontSize: "2rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>
                  {shadow.replace(/_/g, " ").toUpperCase()}
                </h2>
                <p className="text-sm leading-relaxed mb-4 max-w-lg" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                  Это паттерн, который прячется от тебя. Гора не скрывает слабость — она ждёт, пока ты решишься посмотреть.{" "}
                  <span style={{ color: "var(--dm-text)" }}>Тренировка против тени: ×2 XP.</span>
                </p>
                <Link href={`/train?bug_type=${shadow}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm btn-kg-red glow-red"
                  style={{ fontFamily: "var(--font-display)", letterSpacing: "0.08em" }}>
                  СРАЗИТЬСЯ С ТЕНЬЮ ×2 XP →
                </Link>
              </div>
              {analytics?.byBugType.find(b => b.bug_type === shadow) && (() => {
                const s = analytics.byBugType.find(b => b.bug_type === shadow)!;
                return (
                  <div className="shrink-0 text-center flex flex-row md:flex-col gap-5">
                    <div>
                      <div className="text-3xl font-black" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)" }}>{s.accuracy}%</div>
                      <div className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>точность</div>
                    </div>
                    <div>
                      <div className="text-3xl font-black" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-display)" }}>{s.total}</div>
                      <div className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>попыток</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--dm-border)", width: "fit-content" }}>
          {(["overview", "history"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-5 py-2 rounded-lg text-xs font-mono transition-all"
              style={{
                background: tab === t ? "rgba(232,17,45,0.1)" : "transparent",
                color:      tab === t ? "var(--dm-text)"       : "var(--dm-muted)",
                border:     tab === t ? "1px solid rgba(232,17,45,0.3)" : "1px solid transparent",
              }}>
              {t === "overview" ? "Обзор" : "История"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "overview" && (
            <motion.div key="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Fear Map */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                  className="dm-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>КАРТА СТРАХОВ</h2>
                    <span className="text-xs font-mono" style={{ color: "var(--dm-muted)" }}>{rank.masteredCount}/8 освоено</span>
                  </div>
                  <FearMapRadar data={fearData} width={360} height={300} />
                  <p className="text-xs mt-3 text-center" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                    Зелёный = уверенность · Красный = страх · Золото = освоено (≥70%)
                  </p>
                </motion.div>

                {/* Bug type breakdown */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                  className="flex flex-col gap-2">
                  <h2 className="mb-2" style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>
                    8 ТИПОВ БАГОВ
                  </h2>
                  {fearData.map((fd, i) => {
                    const stat     = analytics?.byBugType.find(b => b.bug_type === fd.bug_type);
                    const mastered = fd.confidence_score >= 70;
                    const isShadow = fd.bug_type === shadow;
                    return (
                      <motion.div key={fd.bug_type}
                        initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 + i * 0.04 }}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 relative overflow-hidden"
                        style={{
                          background: isShadow ? "rgba(232,17,45,0.06)" : mastered ? "rgba(245,197,24,0.04)" : "rgba(255,255,255,0.02)",
                          border: `1px solid ${isShadow ? "rgba(232,17,45,0.25)" : mastered ? "rgba(245,197,24,0.2)" : "var(--dm-border)"}`,
                        }}>
                        {isShadow && <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at 100% 50%, rgba(232,17,45,0.06), transparent 60%)" }} />}
                        <div className="flex-1 relative z-10 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-mono" style={{ color: isShadow ? "var(--kg-red)" : mastered ? "var(--kg-gold)" : "var(--dm-text)" }}>
                              {BUG_LABELS[fd.bug_type]}
                            </span>
                            {mastered && <span className="text-[9px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(245,197,24,0.15)", color: "var(--kg-gold)" }}>ОСВОЕН</span>}
                            {isShadow && <span className="text-[9px] px-1.5 py-0.5 rounded font-mono" style={{ background: "rgba(232,17,45,0.15)", color: "var(--kg-red)" }}>ТЕНЬ</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 relative z-10 shrink-0">
                          {stat ? (
                            <>
                              <div className="text-center">
                                <div className="text-sm font-black"
                                  style={{ color: stat.accuracy >= 70 ? "var(--dm-green)" : stat.accuracy >= 40 ? "var(--kg-gold)" : "var(--kg-red)", fontFamily: "var(--font-display)" }}>
                                  {stat.accuracy}%
                                </div>
                                <div className="text-[9px] font-mono" style={{ color: "var(--dm-muted)" }}>точн.</div>
                              </div>
                              <div className="text-center hidden sm:block">
                                <div className="text-sm font-mono" style={{ color: "var(--dm-muted)" }}>{stat.total}</div>
                                <div className="text-[9px] font-mono" style={{ color: "var(--dm-muted)" }}>поп.</div>
                              </div>
                              <TrendArrow trend={stat.trend} />
                            </>
                          ) : (
                            <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.18)" }}>—</span>
                          )}
                        </div>
                        <div className="w-14 relative z-10 shrink-0">
                          <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                            <motion.div initial={{ width: 0 }} animate={{ width: `${fd.confidence_score}%` }}
                              transition={{ duration: 0.8, delay: 0.1 + i * 0.05 }}
                              className="h-full rounded-full"
                              style={{ background: mastered ? "var(--kg-gold)" : isShadow ? "var(--kg-red)" : "var(--dm-blue)" }} />
                          </div>
                          <div className="text-[9px] text-right mt-0.5 font-mono" style={{ color: "var(--dm-muted)" }}>{fd.confidence_score}%</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </div>
            </motion.div>
          )}

          {tab === "history" && (
            <motion.div key="hist" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="dm-card overflow-hidden">
                <div className="px-6 py-4 border-b" style={{ borderColor: "var(--dm-border)" }}>
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>ПОСЛЕДНИЕ ПОПЫТКИ</h2>
                </div>
                {(!analytics || analytics.recentAttempts.length === 0) ? (
                  <div className="px-6 py-12 text-center">
                    <p className="font-mono text-sm mb-4" style={{ color: "var(--dm-muted)" }}>Нет данных — начни тренировку</p>
                    <Link href="/train" className="inline-block px-6 py-2 rounded-lg text-sm btn-kg-red"
                      style={{ fontFamily: "var(--font-display)", letterSpacing: "0.06em" }}>ТРЕНИРОВАТЬСЯ →</Link>
                  </div>
                ) : (
                  <div>
                    {/* Column headers */}
                    <div className="flex items-center gap-4 px-6 py-2 border-b text-[10px] font-mono" style={{ color: "var(--dm-muted)", borderColor: "var(--dm-border)" }}>
                      <div className="w-6 shrink-0" />
                      <div className="flex-1">Тип бага</div>
                      <div className="w-12 text-center">Оценка</div>
                      <div className="w-14 text-right">Время</div>
                      <div className="w-10 text-right">XP</div>
                      <div className="w-16 text-right hidden md:block">Дата</div>
                    </div>
                    {analytics.recentAttempts.map((a, i) => (
                      <motion.div key={a.id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.035 }}
                        className="flex items-center gap-4 px-6 py-3 border-b transition-colors hover:bg-white/[0.02]"
                        style={{ borderColor: "var(--dm-border)" }}>
                        <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{ background: a.fixed ? "rgba(74,255,154,0.1)" : "rgba(232,17,45,0.1)" }}>
                          <span className="text-xs" style={{ color: a.fixed ? "var(--dm-green)" : "var(--kg-red)" }}>{a.fixed ? "✓" : "✗"}</span>
                        </div>
                        <span className="text-sm font-mono flex-1 min-w-0 truncate"
                          style={{ color: a.bug_type === shadow ? "var(--kg-red)" : "var(--dm-text)" }}>
                          {a.bug_type}
                        </span>
                        <div className="w-12 text-center">
                          <span className="text-sm font-black"
                            style={{ color: a.reasoning_score >= 70 ? "var(--kg-gold)" : a.reasoning_score >= 40 ? "var(--dm-muted)" : "var(--kg-red)", fontFamily: "var(--font-display)" }}>
                            {a.reasoning_score}
                          </span>
                        </div>
                        <span className="w-14 text-right text-xs font-mono" style={{ color: "var(--dm-muted)" }}>{fmtMs(a.response_time_ms)}</span>
                        <span className="w-10 text-right text-xs font-black tabular-nums" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)" }}>+{a.xp_gained}</span>
                        <span className="w-16 text-right text-xs font-mono hidden md:block" style={{ color: "rgba(255,255,255,0.2)" }}>
                          {new Date(a.created_at).toLocaleDateString("ru", { day: "2-digit", month: "short" })}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom CTAs */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href={shadow ? `/train?bug_type=${shadow}` : "/train"}
            className="dm-card p-5 text-center transition-all cursor-pointer block hover:opacity-90"
            style={{ borderColor: "rgba(232,17,45,0.3)" }}>
            <p className="font-black mb-1" style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--kg-red)", letterSpacing: "0.06em" }}>ПОБЕДИТЬ ТЕНЬ</p>
            <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>×2 XP · {shadow ?? "слабый тип"}</p>
          </Link>
          <Link href="/train"
            className="dm-card p-5 text-center transition-all cursor-pointer block hover:opacity-90">
            <p className="font-black mb-1" style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--dm-text)", letterSpacing: "0.06em" }}>ОБЫЧНАЯ ТРЕНИРОВКА</p>
            <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>адаптивная сложность</p>
          </Link>
          <Link href="/ghost"
            className="dm-card p-5 text-center transition-all cursor-pointer block hover:opacity-90"
            style={{ borderColor: "rgba(74,158,255,0.25)" }}>
            <p className="font-black mb-1" style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--dm-blue)", letterSpacing: "0.06em" }}>РЕЖИМ ПРИЗРАКА</p>
            <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>гонка против себя прошлого</p>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
