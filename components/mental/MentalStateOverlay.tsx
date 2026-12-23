"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTrainStore } from "@/store/useTrainStore";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";

const STATE_DATA = {
  stuck: {
    color: "var(--dm-gold)",
    glow: "rgba(240,192,64,0.15)",
    title: "ЗАМЕР",
    breathLabel: ["вдох медленно...", "выдох..."],
  },
  fatigue: {
    color: "var(--dm-red)",
    glow: "rgba(255,100,100,0.15)",
    title: "УСТАЛОСТЬ",
    breathLabel: ["дыши...", "отпусти..."],
  },
  idle: {
    color: "var(--dm-blue)",
    glow: "rgba(74,158,255,0.15)",
    title: "ПАУЗА",
    breathLabel: ["вдох...", "выдох..."],
  },
} as const;

export default function MentalStateOverlay() {
  const { showMentalBreak, mentalState, setShowMentalBreak } = useTrainStore();
  const [breathPhase, setBreathPhase] = useState<"in" | "out">("in");
  const [secondsLeft, setSecondsLeft] = useState(8);

  useEffect(() => {
    if (!showMentalBreak) return;

    setSecondsLeft(8);
    setBreathPhase("in");

    const interval = setInterval(() => {
      setBreathPhase((prev) => (prev === "in" ? "out" : "in"));
    }, 4000);

    const countdown = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(countdown);
          clearInterval(interval);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(countdown);
    };
  }, [showMentalBreak]);

  const message =
    mentalState === "stuck"
      ? "Паттерн прячется от уставшего взгляда. Подойди с другой стороны."
      : "Гора не торопится. Отдохни — и вернись.";

  const stateKey = mentalState === "stuck" ? "stuck" : mentalState === "fatigue" ? "fatigue" : "idle";
  const { color, glow, title, breathLabel } = STATE_DATA[stateKey];
  const mascotState = mentalState === "stuck" ? "stuck" : mentalState === "fatigue" ? "fatigue" : "idle";

  return (
    <AnimatePresence>
      {showMentalBreak && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: "rgba(6,8,16,0.96)", backdropFilter: "blur(20px)" }}
        >
          {/* Background radial glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(ellipse at 50% 40%, ${glow}, transparent 65%)` }}
          />

          {/* State badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative mb-8 font-mono text-xs tracking-[0.3em] px-5 py-2 rounded-full border"
            style={{ color, borderColor: `${color}40`, background: `${color}10` }}
          >
            {title}
          </motion.div>

          {/* Mascot + breathing ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="relative mb-10 flex items-center justify-center"
          >
            {/* Outer breathing ring */}
            <motion.div
              className="absolute rounded-full"
              animate={{
                scale: breathPhase === "in" ? 1.35 : 1,
                opacity: breathPhase === "in" ? 0.6 : 0.25,
              }}
              transition={{ duration: 4, ease: "easeInOut" }}
              style={{
                width: 240,
                height: 240,
                background: `radial-gradient(circle, ${glow}, transparent 70%)`,
                border: `1px solid ${color}25`,
              }}
            />
            {/* Inner ring */}
            <motion.div
              className="absolute rounded-full"
              animate={{
                scale: breathPhase === "in" ? 0.85 : 0.6,
                opacity: breathPhase === "in" ? 0.4 : 0.15,
              }}
              transition={{ duration: 4, ease: "easeInOut" }}
              style={{
                width: 200,
                height: 200,
                border: `1px solid ${color}35`,
              }}
            />

            {/* Mascot center */}
            <JanbolotMascot size={160} state={mascotState} speaking={false} />

            {/* Breath label */}
            <motion.div
              key={breathPhase}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute -bottom-8 font-mono text-xs"
              style={{ color: "var(--dm-muted)" }}
            >
              {breathPhase === "in" ? breathLabel[0] : breathLabel[1]}
            </motion.div>
          </motion.div>

          {/* ЖАНБОЛОТ label */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-mono text-xs tracking-widest mb-5"
            style={{ color: "var(--dm-muted)" }}
          >
            ЖАНБОЛОТ
          </motion.p>

          {/* Message */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl font-bold text-center max-w-sm leading-relaxed mb-10 px-6"
            style={{ color: "var(--dm-text)" }}
          >
            "{message}"
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex flex-col items-center gap-3"
          >
            {secondsLeft === 0 && (
              <motion.button
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowMentalBreak(false)}
                className="px-8 py-3 rounded-xl font-bold text-sm"
                style={{ background: color, color: "#000" }}
              >
                Вернуться к тренировке
              </motion.button>
            )}
            <button
              onClick={() => setShowMentalBreak(false)}
              className="text-sm transition-colors hover:opacity-70"
              style={{ color: "var(--dm-muted)" }}
            >
              {secondsLeft > 0 ? `продолжить через ${secondsLeft}с...` : "или выйти из сессии"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
