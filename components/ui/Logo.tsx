"use client";

import Link from "next/link";
import { motion } from "framer-motion";

interface Props {
  size?: "sm" | "md" | "lg";
  href?: string;
}

export default function Logo({ size = "md", href = "/" }: Props) {
  const scales = { sm: "text-xs", md: "text-sm", lg: "text-base" };
  const eyeSize = { sm: "w-1.5 h-1", md: "w-2 h-1.5", lg: "w-2.5 h-2" };

  const inner = (
    <motion.div
      className="flex items-center gap-2 select-none"
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 400 }}
    >
      {/* Icon: barс eyes */}
      <div
        className="relative flex items-center justify-center rounded-md"
        style={{
          width: size === "lg" ? 32 : size === "md" ? 26 : 20,
          height: size === "lg" ? 28 : size === "md" ? 22 : 17,
          background: "rgba(74,158,255,0.08)",
          border: "1px solid rgba(74,158,255,0.25)",
        }}
      >
        <div className="flex gap-1 items-center">
          <motion.div
            className={`rounded-full ${eyeSize[size]}`}
            style={{ background: "var(--dm-ice)" }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className={`rounded-full ${eyeSize[size]}`}
            style={{ background: "var(--dm-ice)" }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
          />
        </div>
      </div>

      {/* Text */}
      <span className={`font-mono font-black tracking-tight ${scales[size]}`}>
        <span style={{ color: "var(--dm-text)" }}>JANBO</span>
        <span style={{ color: "var(--dm-muted)" }}>//</span>
        <span style={{ color: "var(--dm-blue)" }}>DEBUGMIND</span>
      </span>
    </motion.div>
  );

  if (href) {
    return (
      <Link href={href} className="no-underline">
        {inner}
      </Link>
    );
  }
  return inner;
}
