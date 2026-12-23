"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function ArenaPage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6"
      style={{ background: "var(--dm-black)" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <p className="font-mono text-xs mb-4 tracking-widest" style={{ color: "var(--dm-muted)" }}>
          ARENA · PHASE 2
        </p>
        <h1 className="text-5xl font-black mb-4" style={{ color: "var(--dm-text)" }}>
          1v1 Debug
        </h1>
        <p className="text-lg mb-8" style={{ color: "var(--dm-muted)" }}>
          Same bug. Two engineers. First to fix wins.
          <br />
          ELO-rated. Coming soon.
        </p>
        <Link
          href="/train"
          className="px-8 py-3 rounded-xl font-bold text-sm"
          style={{ background: "var(--dm-blue)", color: "#000" }}
        >
          Train first →
        </Link>
      </motion.div>
    </main>
  );
}
