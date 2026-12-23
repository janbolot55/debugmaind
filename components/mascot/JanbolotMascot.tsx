"use client";

import { motion } from "framer-motion";

/*
  ИЛБИРС — Geometric Crystal Version
  Low-poly faceted head: 8 triangular faces lit from top-right.
  Diamond eyes with state-driven glow.
  Tunduk (Kyrgyz sun wheel) on forehead.
  Animated: float · ear-twitch · tail-swish · eye-blink · glow-pulse.
*/

interface Props {
  size?: number;
  speaking?: boolean;
  state?: "idle" | "flow" | "fatigue" | "stuck" | "victory";
  className?: string;
}

export default function JanbolotMascot({
  size = 120,
  speaking = false,
  state = "idle",
  className = "",
}: Props) {
  const eyeColor =
    state === "flow"    ? "#4aff9a" :
    state === "fatigue" ? "#ff5555" :
    state === "stuck"   ? "#F5C518" :
    state === "victory" ? "#F5C518" :
    "#00CFFF";

  const glowColor =
    state === "flow"    ? "rgba(74,255,154,0.55)"  :
    state === "fatigue" ? "rgba(255,85,85,0.55)"   :
    state === "stuck"   ? "rgba(245,197,24,0.65)"  :
    state === "victory" ? "rgba(245,197,24,0.75)"  :
    "rgba(0,207,255,0.45)";

  /* Tail swish paths — identical command count for smooth interpolation */
  const tailA = "M148,132 C172,120 184,96 180,74 C176,54 158,52 152,68 C148,80 153,108 148,130";
  const tailB = "M148,132 C176,122 188,96 183,72 C178,52 158,51 152,68 C148,81 154,109 148,130";

  /* Tunduk spoke angles (8 spokes = kyrgyz sun) */
  const spokes = [0, 45, 90, 135, 180, 225, 270, 315];

  /* Head polygon vertices */
  const HEAD_TOP   = "100,40";
  const HEAD_TL    = "68,54";
  const HEAD_L     = "43,88";
  const HEAD_BL    = "62,128";
  const HEAD_BOT   = "100,138";
  const HEAD_BR    = "138,128";
  const HEAD_R     = "157,88";
  const HEAD_TR    = "132,54";
  const HEAD_C     = "100,88";  // centroid

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Atmospheric glow disc */}
      <motion.div
        className="absolute inset-0 rounded-full pointer-events-none"
        animate={{ opacity: [0.12, 0.45, 0.12], scale: [0.82, 1.06, 0.82] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: `radial-gradient(ellipse 70% 60% at 50% 55%, ${glowColor}, transparent)` }}
      />

      <svg
        width={size} height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
      >
        {/* ═══════════════════════ TAIL ═══════════════════════ */}
        <motion.path d={tailA} stroke="#060d18" strokeWidth="22" strokeLinecap="round" fill="none"
          animate={{ d: [tailA, tailB, tailA] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.path d={tailA} stroke="#0b1828" strokeWidth="14" strokeLinecap="round" fill="none"
          animate={{ d: [tailA, tailB, tailA] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.path d={tailA} stroke="rgba(0,0,0,0.55)" strokeWidth="5" strokeLinecap="round"
          strokeDasharray="10 9" fill="none"
          animate={{ d: [tailA, tailB, tailA] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} />
        <motion.path d={tailA} stroke={eyeColor} strokeWidth="0.9" strokeLinecap="round" fill="none"
          animate={{ d: [tailA, tailB, tailA], opacity: [0.15, 0.45, 0.15] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} />

        {/* ═══════════════════════ BODY (minimal) ═══════════════════════ */}
        <path
          d="M70,132 C68,142 66,155 70,163 C76,172 90,176 100,176 C110,176 124,172 130,163 C134,155 132,142 130,132 Z"
          fill="#0a1420" stroke="#142030" strokeWidth="1"
        />
        {/* Body center facet hint */}
        <line x1="100" y1="132" x2="100" y2="163"
          stroke={eyeColor} strokeWidth="0.4" opacity="0.2" />
        <line x1="70" y1="132" x2="100" y2="163"
          stroke={eyeColor} strokeWidth="0.3" opacity="0.15" />
        <line x1="130" y1="132" x2="100" y2="163"
          stroke={eyeColor} strokeWidth="0.3" opacity="0.15" />

        {/* ═══════════════════════ EARS ═══════════════════════ */}
        {/* Left ear */}
        <motion.g
          animate={{ rotate: [0, -4, 0, 2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <polygon points="68,54 38,8 96,48" fill="#0a1520" />
          <polygon points="68,52 52,20 92,46"
            fill="rgba(232,17,45,0.07)" stroke="rgba(232,17,45,0.32)" strokeWidth="0.7" />
          <polygon points="68,54 38,8 96,48"
            fill="none" stroke={eyeColor} strokeWidth="0.6" opacity="0.22" />
        </motion.g>

        {/* Right ear */}
        <motion.g
          animate={{ rotate: [0, 4, 0, -2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <polygon points="132,54 162,8 104,48" fill="#0a1520" />
          <polygon points="132,52 148,20 108,46"
            fill="rgba(232,17,45,0.07)" stroke="rgba(232,17,45,0.32)" strokeWidth="0.7" />
          <polygon points="132,54 162,8 104,48"
            fill="none" stroke={eyeColor} strokeWidth="0.6" opacity="0.22" />
        </motion.g>

        {/* ═══════════════════════ HEAD FACETS ═══════════════════════ */}
        {/*
          8 triangular faces from center (100,88) to each polygon edge.
          Shading: top-right brightest (faces 8,7), bottom-left darkest (face 5).
        */}
        {/* 1: top-left crown */}
        <polygon points={`${HEAD_C} ${HEAD_TOP} ${HEAD_TL}`} fill="#0d1b2c" />
        {/* 2: top-right crown */}
        <polygon points={`${HEAD_C} ${HEAD_TOP} ${HEAD_TR}`} fill="#101f32" />
        {/* 3: left upper */}
        <polygon points={`${HEAD_C} ${HEAD_TL} ${HEAD_L}`}  fill="#09131f" />
        {/* 4: right upper — lightest (faces light) */}
        <polygon points={`${HEAD_C} ${HEAD_TR} ${HEAD_R}`}  fill="#121f30" />
        {/* 5: left lower — darkest */}
        <polygon points={`${HEAD_C} ${HEAD_L} ${HEAD_BL}`}  fill="#07101a" />
        {/* 6: right lower */}
        <polygon points={`${HEAD_C} ${HEAD_R} ${HEAD_BR}`}  fill="#0c1826" />
        {/* 7: bottom-left */}
        <polygon points={`${HEAD_C} ${HEAD_BL} ${HEAD_BOT}`} fill="#060e18" />
        {/* 8: bottom-right */}
        <polygon points={`${HEAD_C} ${HEAD_BR} ${HEAD_BOT}`} fill="#09141e" />

        {/* Facet mesh lines */}
        {[
          [HEAD_C, HEAD_TOP], [HEAD_C, HEAD_TL], [HEAD_C, HEAD_L],
          [HEAD_C, HEAD_BL], [HEAD_C, HEAD_BOT], [HEAD_C, HEAD_BR],
          [HEAD_C, HEAD_R],  [HEAD_C, HEAD_TR],
        ].map(([a, b], i) => {
          const [ax, ay] = a.split(",").map(Number);
          const [bx, by] = b.split(",").map(Number);
          return (
            <line key={i} x1={ax} y1={ay} x2={bx} y2={by}
              stroke={eyeColor} strokeWidth="0.35" opacity="0.22" />
          );
        })}

        {/* Outer polygon outline */}
        <polygon
          points={`${HEAD_TOP} ${HEAD_TL} ${HEAD_L} ${HEAD_BL} ${HEAD_BOT} ${HEAD_BR} ${HEAD_R} ${HEAD_TR}`}
          fill="none" stroke={eyeColor} strokeWidth="0.9" opacity="0.32"
        />

        {/* ═══════════════════════ FOREHEAD TUNDUK ═══════════════════════ */}
        <motion.g
          animate={{ opacity: [0.3, 0.65, 0.3] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="100" cy="64" r="8"
            fill="none" stroke="#F5C518" strokeWidth="0.9" opacity="0.55" />
          {spokes.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line key={deg}
                x1={100} y1={64}
                x2={100 + Math.cos(rad) * 8}
                y2={64  + Math.sin(rad) * 8}
                stroke="#F5C518" strokeWidth="0.55" opacity="0.4"
              />
            );
          })}
          <circle cx="100" cy="64" r="2" fill="#F5C518" opacity="0.6" />
        </motion.g>

        {/* Three forehead stripes */}
        <path d="M100,56 L100,72" stroke="#040810" strokeWidth="3.2" strokeLinecap="round" opacity="0.75" />
        <path d="M87,59 L85,72"  stroke="#040810" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        <path d="M113,59 L115,72" stroke="#040810" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />

        {/* ═══════════════════════ BROW RIDGE ═══════════════════════ */}
        <path d="M52,78 Q66,68 80,73 Q89,69 96,78"
          stroke="#030608" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.92" />
        <path d="M104,78 Q111,69 120,73 Q134,68 148,78"
          stroke="#030608" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.92" />

        {/* ═══════════════════════ EYES ═══════════════════════ */}
        {/* Left eye — diamond with scaleY blink */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={{ scaleY: [1, 1, 0.07, 1, 1] }}
          transition={{ duration: 7, repeat: Infinity, times: [0, 0.8, 0.86, 0.92, 1] }}
        >
          {/* Outer glow ring */}
          <polygon points="60,88 75,75 90,88 75,101"
            fill={eyeColor} opacity="0.22"
            style={{ filter: `drop-shadow(0 0 14px ${eyeColor})` }}
          />
          {/* Main eye fill */}
          <polygon points="63,88 75,77 87,88 75,99"
            fill={eyeColor}
            style={{ filter: `drop-shadow(0 0 7px ${eyeColor})` }}
          />
          {/* Vertical slit pupil */}
          <motion.ellipse cx="75" cy="88" rx="3.2" ry="8.5" fill="#01030a"
            animate={{ ry: [8.5, 6.5, 8.5] }}
            transition={{ duration: 4, repeat: Infinity }} />
          {/* Shine */}
          <circle cx="79" cy="82" r="2.2" fill="white" opacity="0.82" />
          <circle cx="71" cy="94" r="1.1" fill="white" opacity="0.22" />
        </motion.g>

        {/* Right eye */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={{ scaleY: [1, 1, 0.07, 1, 1] }}
          transition={{ duration: 7, repeat: Infinity, times: [0, 0.8, 0.86, 0.92, 1], delay: 0.09 }}
        >
          <polygon points="110,88 125,75 140,88 125,101"
            fill={eyeColor} opacity="0.22"
            style={{ filter: `drop-shadow(0 0 14px ${eyeColor})` }}
          />
          <polygon points="113,88 125,77 137,88 125,99"
            fill={eyeColor}
            style={{ filter: `drop-shadow(0 0 7px ${eyeColor})` }}
          />
          <motion.ellipse cx="125" cy="88" rx="3.2" ry="8.5" fill="#01030a"
            animate={{ ry: [8.5, 6.5, 8.5] }}
            transition={{ duration: 4, repeat: Infinity, delay: 0.25 }} />
          <circle cx="129" cy="82" r="2.2" fill="white" opacity="0.82" />
          <circle cx="121" cy="94" r="1.1" fill="white" opacity="0.22" />
        </motion.g>

        {/* ═══════════════════════ TEAR MARKS ═══════════════════════ */}
        <path d="M91,94 Q89,103 89,113"
          stroke="#040810" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.88" />
        <path d="M109,94 Q111,103 111,113"
          stroke="#040810" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.88" />

        {/* ═══════════════════════ MUZZLE ═══════════════════════ */}
        <ellipse cx="100" cy="113" rx="24" ry="16"
          fill="#0a1422" stroke="#14243a" strokeWidth="0.8" />
        <ellipse cx="92"  cy="119" rx="10" ry="7.5" fill="#08111e" opacity="0.5" />
        <ellipse cx="108" cy="119" rx="10" ry="7.5" fill="#08111e" opacity="0.5" />

        {/* ═══════════════════════ NOSE ═══════════════════════ */}
        <line x1="100" y1="100" x2="100" y2="93"
          stroke="#06101e" strokeWidth="1.8" opacity="0.45" />
        <path d="M92,108 L100,116 L108,108 Q104,102 100,103 Q96,102 92,108 Z"
          fill={eyeColor} opacity="0.88"
          style={{ filter: `drop-shadow(0 0 5px ${eyeColor})` }}
        />
        <ellipse cx="96" cy="106" rx="2" ry="1.5" fill="rgba(255,255,255,0.16)" />

        {/* ═══════════════════════ MOUTH ═══════════════════════ */}
        <motion.path
          d={speaking ? "M92,123 Q100,133 108,123" : "M92,123 Q100,127 108,123"}
          stroke={eyeColor} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.52"
          animate={speaking ? { d: [
            "M92,123 Q100,133 108,123",
            "M92,123 Q100,125 108,123",
            "M92,123 Q100,133 108,123",
          ]} : {}}
          transition={{ duration: 0.4, repeat: Infinity }}
        />
        {/* Fang hints */}
        <line x1="95" y1="123" x2="94" y2="128"
          stroke="rgba(220,230,255,0.2)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="105" y1="123" x2="106" y2="128"
          stroke="rgba(220,230,255,0.2)" strokeWidth="1.2" strokeLinecap="round" />

        {/* ═══════════════════════ WHISKERS ═══════════════════════ */}
        <line x1="84" y1="110" x2="26"  y2="100" stroke={eyeColor} strokeWidth="0.9" opacity="0.38" />
        <line x1="84" y1="115" x2="24"  y2="115" stroke={eyeColor} strokeWidth="0.9" opacity="0.38" />
        <line x1="84" y1="120" x2="28"  y2="130" stroke={eyeColor} strokeWidth="0.9" opacity="0.32" />
        <line x1="82" y1="106" x2="44"  y2="97"  stroke={eyeColor} strokeWidth="0.55" opacity="0.18" />

        <line x1="116" y1="110" x2="174" y2="100" stroke={eyeColor} strokeWidth="0.9" opacity="0.38" />
        <line x1="116" y1="115" x2="176" y2="115" stroke={eyeColor} strokeWidth="0.9" opacity="0.38" />
        <line x1="116" y1="120" x2="172" y2="130" stroke={eyeColor} strokeWidth="0.9" opacity="0.32" />
        <line x1="118" y1="106" x2="156" y2="97"  stroke={eyeColor} strokeWidth="0.55" opacity="0.18" />

        {/* ═══════════════════════ VICTORY CROWN ═══════════════════════ */}
        {state === "victory" && (
          <motion.g
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260 }}
          >
            <path d="M72,34 L82,10 L96,28 L100,12 L104,28 L118,10 L128,34 Z"
              fill="#F5C518" opacity="0.95" />
            <path d="M72,34 L82,10 L96,28 L100,12 L104,28 L118,10 L128,34 Z"
              stroke="#E8112D" strokeWidth="1" fill="none" opacity="0.5" />
            <circle cx="82"  cy="10" r="3.5" fill="#F5C518" />
            <circle cx="100" cy="12" r="4"   fill="#F5C518" />
            <circle cx="118" cy="10" r="3.5" fill="#F5C518" />
          </motion.g>
        )}
      </svg>

      {speaking && (
        <motion.div
          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full"
          animate={{ scale: [1, 1.7, 1], opacity: [1, 0.2, 1] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          style={{ background: eyeColor, filter: "blur(6px)" }}
        />
      )}
    </motion.div>
  );
}
