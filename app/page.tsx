"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";

/* ─── Pre-computed snow particles (no Math.random = no hydration mismatch) ─── */
const SNOW = Array.from({ length: 60 }, (_, i) => {
  const s = (i * 7919 + 137) % 1000;
  return {
    id: i,
    left:  ((s * 137) % 1000) / 10,
    dur:   8  + (s % 10),
    delay: (s % 1000) / 100,
    size:  1.2 + ((s * 31) % 30) / 10,
    op:    0.25 + ((s * 17) % 50) / 100,
  };
});

const FEATURES = [
  { icon: "◈", label: "4-STEP LOOP",      desc: "READ → LOCATE → EXPLAIN → FIX. Every rep sharpens one thing.",    color: "var(--dm-blue)",  glow: "rgba(74,158,255,0.18)"  },
  { icon: "◉", label: "ИЛБИРС ENGINE",    desc: "AI mentor reads your reasoning. Scores logic. Never gives answers.", color: "var(--kg-gold)", glow: "rgba(245,197,24,0.18)"  },
  { icon: "◎", label: "FEAR MAP",         desc: "Radar chart of your psychological debugging profile.",              color: "var(--dm-green)", glow: "rgba(74,255,154,0.15)"  },
  { icon: "◆", label: "SQUAD MODE",       desc: "4 roles. One codebase. No single player sees everything.",          color: "var(--kg-red)",  glow: "rgba(232,17,45,0.18)"   },
];

const STEPS = [
  { n: "01", label: "READ",    desc: "Understand the full context. Zero hints.",     color: "var(--dm-blue)"  },
  { n: "02", label: "LOCATE",  desc: "Click the exact broken line.",                 color: "var(--kg-gold)" },
  { n: "03", label: "EXPLAIN", desc: "Type your reasoning. AI scores the logic.",    color: "var(--dm-green)" },
  { n: "04", label: "FIX",     desc: "Rewrite in the editor. Tests run instantly.",  color: "var(--kg-red)"  },
];

const BUG_TYPES = [
  { label: "logic_error",  c: "var(--kg-red)"   },
  { label: "off_by_one",   c: "var(--kg-gold)"  },
  { label: "state_bug",    c: "var(--dm-blue)"  },
  { label: "flow_bug",     c: "var(--dm-ice)"   },
  { label: "type_bug",     c: "var(--dm-purple)"},
  { label: "async_bug",    c: "var(--dm-green)" },
  { label: "null_bug",     c: "var(--kg-red)"   },
  { label: "boundary_bug", c: "var(--kg-gold)"  },
];

/* ─── Tunduk (тундук) — Kyrgyz yurt roof circle decorative motif ─── */
function Tunduk({ size = 120, opacity = 0.18, spin = false }: { size?: number; opacity?: number; spin?: boolean }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * 45) * Math.PI / 180);
  const r = size / 2;
  const inner = r * 0.22;
  const outer = r * 0.92;
  return (
    <motion.svg
      width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none"
      animate={spin ? { rotate: [0, 360] } : {}}
      transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      style={{ opacity }}
    >
      <circle cx={r} cy={r} r={outer} stroke="var(--kg-gold)" strokeWidth="1.5" />
      <circle cx={r} cy={r} r={inner} stroke="var(--kg-gold)" strokeWidth="1.5" />
      {spokes.map((a, i) => (
        <line key={i}
          x1={r + inner * Math.cos(a)} y1={r + inner * Math.sin(a)}
          x2={r + outer * Math.cos(a)} y2={r + outer * Math.sin(a)}
          stroke="var(--kg-gold)" strokeWidth="1" />
      ))}
      {/* Diagonal lattice ring */}
      {spokes.map((a, i) => {
        const mid = r * 0.58;
        const a2  = a + (22.5 * Math.PI / 180);
        return (
          <line key={`d${i}`}
            x1={r + mid * Math.cos(a)} y1={r + mid * Math.sin(a)}
            x2={r + mid * Math.cos(a2)} y2={r + mid * Math.sin(a2)}
            stroke="var(--kg-gold)" strokeWidth="0.8" opacity="0.6" />
        );
      })}
    </motion.svg>
  );
}

/* ─── Tian Shan mountain silhouettes ─── */
function TianShan() {
  return (
    <div className="mountain-bg" style={{ height: "65%" }}>
      {/* Layer 5 — distant haze, very faint blue-grey */}
      <svg viewBox="0 0 1440 280" preserveAspectRatio="none"
        className="w-full absolute bottom-0 animate-mountain"
        style={{ animationDelay: "0s", opacity: 0.45 }}>
        <path d="M0,280 L0,210 L60,168 L110,192 L160,148 L210,175 L268,122 L320,155 L375,96 L430,132 L490,70 L550,108 L610,52 L670,92 L730,30 L790,72 L855,14 L915,58 L975,4 L1035,50 L1095,8 L1155,55 L1215,12 L1275,58 L1335,20 L1390,52 L1440,28 L1440,280 Z"
          fill="rgba(12,24,46,0.5)" />
      </svg>
      {/* Layer 4 — far peaks, moonlit blue */}
      <svg viewBox="0 0 1440 260" preserveAspectRatio="none"
        className="w-full absolute bottom-0 animate-mountain"
        style={{ animationDelay: "0.8s", opacity: 0.65 }}>
        <path d="M0,260 L0,196 L55,148 L100,172 L155,112 L205,148 L265,82 L320,120 L382,55 L438,98 L500,38 L560,80 L622,18 L678,60 L740,0 L798,45 L862,8 L920,52 L984,2 L1042,48 L1105,6 L1162,52 L1225,10 L1285,55 L1345,15 L1400,50 L1440,28 L1440,260 Z"
          fill="rgba(8,18,38,0.72)" />
        {/* Faint moonlight on far peaks */}
        <path d="M735,12 L740,0 L745,12 Z" fill="rgba(200,220,255,0.12)" />
        <path d="M979,14 L984,2 L989,14 Z" fill="rgba(200,220,255,0.1)" />
      </svg>
      {/* Layer 3 — mid peaks */}
      <svg viewBox="0 0 1440 230" preserveAspectRatio="none"
        className="w-full absolute bottom-0 animate-mountain"
        style={{ animationDelay: "2s", opacity: 0.82 }}>
        <path d="M0,230 L0,168 L70,105 L130,140 L200,72 L265,112 L335,44 L400,88 L468,20 L535,68 L600,10 L665,55 L730,0 L792,46 L860,6 L922,52 L990,0 L1050,48 L1118,5 L1180,50 L1245,8 L1310,55 L1375,14 L1440,45 L1440,230 Z"
          fill="rgba(7,14,28,0.88)" />
        {/* Mid-range snow hints */}
        <path d="M725,12 L730,0 L735,12 Z" fill="rgba(220,235,255,0.2)" />
        <path d="M855,18 L860,6 L865,18 Z" fill="rgba(220,235,255,0.18)" />
        <path d="M985,12 L990,0 L995,12 Z" fill="rgba(220,235,255,0.18)" />
      </svg>
      {/* Layer 2 — near peaks with red glow */}
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none"
        className="w-full absolute bottom-0 animate-mountain"
        style={{ animationDelay: "3.5s", opacity: 0.94 }}>
        <path d="M0,200 L0,145 L85,72 L165,115 L255,40 L345,88 L435,16 L520,65 L608,5 L692,52 L782,0 L870,48 L960,2 L1048,50 L1138,4 L1220,52 L1310,8 L1385,48 L1440,24 L1440,200 Z"
          fill="rgba(6,10,22,0.97)" />
        {/* Red atmospheric glow between far-mid peaks */}
        <defs>
          <linearGradient id="peakGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(232,17,45,0.06)" />
            <stop offset="100%" stopColor="rgba(232,17,45,0)" />
          </linearGradient>
        </defs>
        <path d="M0,200 L0,145 L85,72 L165,115 L255,40 L345,88 L435,16 L520,65 L608,5 L692,52 L782,0 L870,48 L960,2 L1048,50 L1138,4 L1220,52 L1310,8 L1385,48 L1440,24 L1440,200 Z"
          fill="url(#peakGlow)" />
      </svg>
      {/* Layer 1 — foreground, sharpest, darkest */}
      <svg viewBox="0 0 1440 170" preserveAspectRatio="none"
        className="w-full absolute bottom-0"
        style={{ opacity: 1 }}>
        <path d="M0,170 L0,122 L100,45 L185,95 L290,18 L395,72 L498,2 L588,52 L682,0 L775,50 L872,4 L968,54 L1065,0 L1160,50 L1258,6 L1350,52 L1440,22 L1440,170 Z"
          fill="var(--dm-black)" />
        {/* Large snow caps on the 3 dominant peaks */}
        <path d="M488,16 L498,2 L510,16 L505,20 L493,20 Z" fill="rgba(240,244,255,0.55)" />
        <path d="M670,14 L682,0 L694,14 L690,19 L674,19 Z" fill="rgba(240,244,255,0.6)" />
        <path d="M1053,14 L1065,0 L1077,14 L1073,19 L1057,19 Z" fill="rgba(240,244,255,0.5)" />
        {/* Secondary snow touches */}
        <path d="M280,30 L290,18 L300,30 Z" fill="rgba(240,244,255,0.3)" />
        <path d="M862,17 L872,4 L882,17 Z" fill="rgba(240,244,255,0.3)" />
        <path d="M1248,18 L1258,6 L1268,18 Z" fill="rgba(240,244,255,0.28)" />
        {/* Cold blue ridge highlight */}
        <path d="M488,16 L498,2 L680,0 L682,0 L692,14"
          fill="none" stroke="rgba(74,158,255,0.08)" strokeWidth="1" />
      </svg>
    </div>
  );
}

export default function LandingPage() {
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 600], [0, -60]);

  return (
    <main className="relative min-h-screen overflow-x-hidden" style={{ background: "var(--dm-black)" }}>

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex flex-col overflow-hidden">

        {/* Ambient background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div style={{
            position: "absolute", top: "10%", left: "15%", width: 600, height: 600,
            background: "radial-gradient(circle, rgba(232,17,45,0.04) 0%, transparent 70%)",
            borderRadius: "50%",
          }} />
          <div style={{
            position: "absolute", top: "20%", right: "10%", width: 500, height: 500,
            background: "radial-gradient(circle, rgba(74,158,255,0.05) 0%, transparent 70%)",
            borderRadius: "50%",
          }} />
        </div>

        {/* Snow particles */}
        <div className="snow-wrap">
          {SNOW.map(p => (
            <div key={p.id} className="snow-dot" style={{
              left:              `${p.left}%`,
              top:               "-8px",
              width:             p.size,
              height:            p.size,
              opacity:           p.op,
              animationDuration: `${p.dur}s`,
              animationDelay:    `${p.delay}s`,
            }} />
          ))}
        </div>

        {/* Tunduk decorative elements */}
        <div className="absolute top-20 right-8 pointer-events-none hidden lg:block">
          <Tunduk size={140} opacity={0.12} spin />
        </div>
        <div className="absolute bottom-32 left-6 pointer-events-none hidden lg:block">
          <Tunduk size={80} opacity={0.08} spin />
        </div>

        {/* Nav */}
        <nav className="relative z-30 flex items-center justify-between px-8 py-5 border-b"
          style={{ borderColor: "rgba(26,46,74,0.6)", background: "rgba(6,8,22,0.6)", backdropFilter: "blur(16px)" }}>
          <div className="flex items-center gap-2 select-none">
            <div className="relative flex items-center justify-center rounded-lg"
              style={{ width: 30, height: 24, background: "rgba(232,17,45,0.1)", border: "1px solid rgba(232,17,45,0.3)" }}>
              <motion.div className="flex gap-1.5 items-center">
                <motion.div className="w-2 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                  animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.5, repeat: Infinity }} />
                <motion.div className="w-2 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                  animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.2 }} />
              </motion.div>
            </div>
            <span className="font-mono text-sm font-black tracking-tight">
              <span style={{ color: "var(--dm-text)" }}>JANBO</span>
              <span style={{ color: "var(--dm-muted)" }}>//</span>
              <span style={{ color: "var(--kg-red)" }}>DEBUGMIND</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            {[["Train", "/train"], ["Squad", "/squad"], ["Dashboard", "/dashboard"]].map(([label, href]) => (
              <Link key={href} href={href}
                className="text-sm transition-colors hover:text-white hidden sm:block"
                style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                {label}
              </Link>
            ))}
            <Link href="/login"
              className="text-sm px-4 py-2 rounded-lg border transition-all hover:scale-105"
              style={{ borderColor: "rgba(232,17,45,0.4)", color: "var(--kg-red)", fontFamily: "var(--font-mono)", background: "rgba(232,17,45,0.06)" }}>
              Sign In
            </Link>
          </div>
        </nav>

        {/* Hero content */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="w-full max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row items-center gap-8 lg:gap-0">

            {/* Left — copy */}
            <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">

              {/* Pill badge */}
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs"
                style={{
                  borderColor: "rgba(232,17,45,0.35)",
                  background: "rgba(232,17,45,0.06)",
                  color: "var(--kg-red)",
                  fontFamily: "var(--font-mono)",
                }}>
                <motion.span animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>●</motion.span>
                Platform for the Engineering Mind
              </motion.div>

              {/* Main headline */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
              >
                <h1 className="display text-[88px] md:text-[120px] leading-none mb-0"
                  style={{ color: "var(--dm-text)", fontFamily: "var(--font-display)" }}>
                  DEBUG
                </h1>
                <h1 className="display text-[88px] md:text-[120px] leading-none mb-2 text-gradient-fire"
                  style={{ fontFamily: "var(--font-display)" }}>
                  LIKE ИЛБИРС.
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="text-base md:text-lg mb-10 max-w-xl leading-relaxed"
                style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                The snow leopard doesn&apos;t rush. It studies.{" "}
                <span style={{ color: "var(--dm-text)" }}>
                  Read code → find the bug → understand why → fix it.
                </span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45 }}
                className="flex flex-col sm:flex-row gap-4">
                <Link href="/signup"
                  className="group relative px-8 py-4 rounded-xl font-black text-base overflow-hidden transition-all hover:scale-105 glow-red btn-kg-red"
                  style={{ fontSize: "1.1rem", letterSpacing: "0.06em" }}>
                  <span className="relative z-10" style={{ fontFamily: "var(--font-display)" }}>
                    START TRAINING — FREE
                  </span>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                </Link>
                <Link href="/train"
                  className="px-8 py-4 rounded-xl text-base border transition-all hover:scale-105"
                  style={{
                    borderColor: "rgba(26,46,74,0.8)",
                    color: "var(--dm-text)",
                    background: "rgba(11,20,34,0.6)",
                    fontFamily: "var(--font-display)",
                    letterSpacing: "0.06em",
                    fontSize: "1.1rem",
                  }}>
                  TRY A CHALLENGE
                </Link>
              </motion.div>

              {/* Stats row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="flex items-center gap-6 mt-10">
                {[["8", "Bug types"], ["4", "Training steps"], ["∞", "Reps"]].map(([n, l]) => (
                  <div key={l} className="text-center">
                    <div className="text-2xl font-black" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-display)" }}>{n}</div>
                    <div className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>{l}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — IRBIS */}
            <motion.div
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              className="flex-shrink-0 flex flex-col items-center gap-5 relative"
            >
              {/* Tunduk halo behind mascot */}
              <div className="absolute" style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
                <Tunduk size={320} opacity={0.1} spin />
              </div>

              {/* Mascot */}
              <div className="relative z-10">
                <JanbolotMascot size={280} state="idle" speaking={false} />
              </div>

              {/* Name card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 }}
                className="relative z-10 glass rounded-2xl px-6 py-4 max-w-[260px] text-center border"
                style={{ borderColor: "rgba(232,17,45,0.2)" }}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                    animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity }} />
                  <span style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", fontSize: "1rem", letterSpacing: "0.1em" }}>
                    ИЛБИРС
                  </span>
                  <motion.div className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--kg-red)" }}
                    animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.4 }} />
                </div>
                <p style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)", fontSize: "0.72rem", lineHeight: 1.5 }}>
                  "The mountain does not reveal its secrets to those who do not climb."
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Mountains */}
        <motion.div style={{ y: parallaxY, height: "55%" }} className="absolute bottom-0 left-0 right-0 pointer-events-none z-0">
          <TianShan />
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1"
          style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
          <span className="text-xs">SCROLL</span>
          <span className="text-xs">↓</span>
        </motion.div>
      </section>

      {/* ─── 4-STEP LOOP ─── */}
      <section className="relative py-28 px-6" style={{ background: "var(--dm-black)" }}>
        <div className="absolute inset-0 opacity-[0.025]" style={{
          backgroundImage: "linear-gradient(var(--dm-border) 1px, transparent 1px), linear-gradient(90deg, var(--dm-border) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }} />

        <div className="max-w-5xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <p className="text-xs mb-3" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>THE TRAINING LOOP</p>
            <h2 className="text-5xl md:text-6xl" style={{ fontFamily: "var(--font-display)", color: "var(--dm-text)" }}>
              EVERY SESSION.<br />
              <span className="text-gradient-fire">ALWAYS IN ORDER.</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px -translate-y-1/2"
              style={{ background: "linear-gradient(90deg, transparent, var(--dm-border), var(--dm-border), transparent)" }} />

            {STEPS.map((step, i) => (
              <motion.div key={step.n}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6, scale: 1.03 }}
                className="dm-card p-6 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity"
                  style={{ background: `radial-gradient(ellipse at 50% 100%, ${step.color}14, transparent 70%)` }} />
                <motion.div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-black"
                  style={{ background: `${step.color}15`, border: `1px solid ${step.color}40`, color: step.color, fontFamily: "var(--font-mono)" }}
                  animate={{ boxShadow: [`0 0 0 ${step.color}00`, `0 0 14px ${step.color}55`, `0 0 0 ${step.color}00`] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.8 }}>
                  {step.n}
                </motion.div>
                <span className="text-3xl" style={{ color: step.color, fontFamily: "var(--font-display)" }}>
                  {step.label}
                </span>
                <p className="text-xs leading-relaxed" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="py-24 px-6" style={{ background: "var(--dm-surface)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <p className="text-xs mb-3" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>WHAT MAKES THIS DIFFERENT</p>
            <h2 className="text-5xl md:text-6xl" style={{ fontFamily: "var(--font-display)", color: "var(--dm-text)" }}>
              BUILT FOR THE MIND.<br />
              <span className="text-gradient-blue">NOT THE COURSE.</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={f.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="dm-card p-8 relative overflow-hidden cursor-default">
                <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `radial-gradient(ellipse at 10% 50%, ${f.glow}, transparent 65%)` }} />
                <div className="relative z-10">
                  <motion.div className="text-4xl mb-5" style={{ color: f.color }}
                    animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 4, repeat: Infinity, delay: i * 0.9 }}>
                    {f.icon}
                  </motion.div>
                  <h3 className="text-2xl mb-3" style={{ color: f.color, fontFamily: "var(--font-display)" }}>
                    {f.label}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                    {f.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BUG TYPES ─── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10">
            <p className="text-xs mb-3" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>8 BUG CATEGORIES</p>
            <h2 className="text-4xl md:text-5xl" style={{ fontFamily: "var(--font-display)", color: "var(--dm-text)" }}>
              EVERY WEAKNESS<br /><span className="text-gradient-fire">HAS A NAME.</span>
            </h2>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-3">
            {BUG_TYPES.map((bt, i) => (
              <motion.span key={bt.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ scale: 1.1, y: -3 }}
                className="text-sm px-5 py-2 rounded-full border cursor-default transition-all"
                style={{
                  borderColor: `${bt.c}45`,
                  color: bt.c,
                  background: `${bt.c}0d`,
                  fontFamily: "var(--font-mono)",
                }}>
                {bt.label}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── IRBIS QUOTE ─── */}
      <section className="py-28 px-6" style={{ background: "var(--dm-surface)" }}>
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="dm-card p-10 md:p-14 relative overflow-hidden flex flex-col md:flex-row items-center gap-10 border-glow-animated">
            <div className="absolute inset-0 opacity-15"
              style={{ background: "radial-gradient(ellipse at 20% 60%, rgba(232,17,45,0.2), transparent 70%)" }} />
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: "linear-gradient(90deg, transparent, var(--kg-red), var(--kg-gold), transparent)" }} />

            <div className="relative z-10 flex-shrink-0">
              <JanbolotMascot size={150} state="idle" speaking />
            </div>

            <div className="relative z-10 text-center md:text-left">
              <p className="text-xs mb-3 tracking-widest" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                ИЛБИРС — Ancient Snow Leopard of Tian Shan
              </p>
              <blockquote className="text-2xl md:text-3xl mb-4 leading-tight"
                style={{ color: "var(--dm-text)", fontFamily: "var(--font-display)" }}>
                &ldquo;THE MOUNTAIN DOES NOT RUSH.{" "}
                <span className="text-gradient-fire">REST, THEN RETURN.&rdquo;</span>
              </blockquote>
              <p className="text-sm leading-relaxed" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                Your AI mentor. Reads your reasoning. Scores your logic. Never reveals the answer.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div style={{
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
            width: 800, height: 800, opacity: 0.04,
            background: "radial-gradient(circle, var(--kg-red), transparent 65%)",
          }} />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}>

            <div className="flex justify-center mb-8 opacity-20">
              <Tunduk size={100} opacity={1} />
            </div>

            <h2 className="mb-4 leading-none" style={{ fontFamily: "var(--font-display)", fontSize: "clamp(3rem, 8vw, 6rem)", color: "var(--dm-text)" }}>
              YOUR BUGS ARE
            </h2>
            <h2 className="mb-6 leading-none text-gradient-fire"
              style={{ fontFamily: "var(--font-display)", fontSize: "clamp(3rem, 8vw, 6rem)" }}>
              NOT RANDOM.
            </h2>
            <p className="text-lg mb-10" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
              They are patterns. Train the mind that finds them.
            </p>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
              <Link href="/signup"
                className="inline-block px-14 py-5 rounded-xl transition-all glow-red btn-kg-red"
                style={{ fontSize: "1.4rem" }}>
                ENTER THE PLATFORM
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="py-8 px-8 border-t flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderColor: "var(--dm-border)" }}>
        <span className="font-mono font-black tracking-tight text-sm">
          <span style={{ color: "var(--dm-text)" }}>JANBO</span>
          <span style={{ color: "var(--dm-muted)" }}>//</span>
          <span style={{ color: "var(--kg-red)" }}>DEBUGMIND</span>
        </span>
        <span className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
          Кыргызстан · Built for those who think in code
        </span>
        <div className="flex items-center gap-5 text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
          <Link href="/train" className="hover:text-white transition-colors">Train</Link>
          <Link href="/squad" className="hover:text-white transition-colors">Squad</Link>
          <Link href="/login" className="hover:text-white transition-colors">Login</Link>
        </div>
      </footer>
    </main>
  );
}
