"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";

const SNOW = Array.from({ length: 35 }, (_, i) => {
  const s = (i * 6271 + 99) % 1000;
  return { id: i, left: ((s * 137) % 1000) / 10, dur: 9 + (s % 9), delay: (s % 900) / 100, size: 1 + ((s * 31) % 25) / 10, op: 0.2 + ((s * 17) % 45) / 100 };
});

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase не настроен. Добавь реальные ключи в .env.local");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message === "Invalid login credentials" ? "Неверный email или пароль." : authError.message);
        setLoading(false);
        return;
      }
      const params = new URLSearchParams(window.location.search);
      router.push(params.get("redirectTo") ?? "/dashboard");
    } catch {
      setError("Непредвиденная ошибка. Попробуй снова.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "var(--dm-black)" }}>

      {/* Snow */}
      <div className="snow-wrap">
        {SNOW.map(p => (
          <div key={p.id} className="snow-dot" style={{ left: `${p.left}%`, top: "-8px", width: p.size, height: p.size, opacity: p.op, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }} />
        ))}
      </div>

      {/* Mountains at bottom */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-0">
        <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="w-full" style={{ height: 180 }}>
          <path d="M0,180 L0,130 L120,65 L220,105 L340,42 L460,88 L570,20 L670,70 L760,6 L860,56 L960,2 L1060,50 L1160,10 L1260,57 L1360,20 L1440,50 L1440,180 Z" fill="rgba(10,18,32,0.9)" />
        </svg>
        <svg viewBox="0 0 1440 140" preserveAspectRatio="none" className="w-full absolute bottom-0" style={{ height: 140 }}>
          <path d="M0,140 L0,100 L140,44 L250,88 L380,22 L500,70 L620,5 L730,54 L840,0 L950,46 L1060,2 L1170,48 L1280,12 L1380,50 L1440,26 L1440,140 Z" fill="var(--dm-black)" />
          <path d="M608,16 L620,5 L632,16 Z" fill="rgba(240,244,255,0.3)" />
          <path d="M828,10 L840,0 L852,10 Z" fill="rgba(240,244,255,0.28)" />
        </svg>
      </div>

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none z-0"
        style={{ background: "radial-gradient(ellipse at 50% 20%, rgba(232,17,45,0.05), transparent 60%)" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-4">
            <span className="font-mono text-xs" style={{ color: "var(--dm-muted)" }}>JANBO//</span>
            <span className="font-black" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", fontSize: "1.3rem", letterSpacing: "0.05em" }}>DEBUGMIND</span>
          </Link>

          <div className="flex justify-center mb-3">
            <JanbolotMascot size={88} state="idle" />
          </div>

          <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
            Return to the platform, warrior.
          </p>
        </div>

        {!isSupabaseConfigured() && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-5 px-4 py-3 rounded-xl text-xs font-mono"
            style={{ background: "rgba(245,197,24,0.07)", border: "1px solid rgba(245,197,24,0.25)", color: "var(--kg-gold)" }}>
            ⚠ Supabase не настроен — добавь ключи в <code className="opacity-70">.env.local</code>
          </motion.div>
        )}

        {/* Card */}
        <div className="dm-card p-8 border-glow-animated" style={{ background: "rgba(11,20,34,0.9)" }}>

          <h1 className="mb-7" style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>
            SIGN IN
          </h1>

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            {[
              { label: "EMAIL",    type: "email",    val: email,    set: setEmail,    ph: "you@example.com" },
              { label: "PASSWORD", type: "password", val: password, set: setPassword, ph: "••••••••" },
            ].map(({ label, type, val, set, ph }) => (
              <div key={label} className="flex flex-col gap-2">
                <label className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>{label}</label>
                <input
                  type={type} value={val} onChange={e => set(e.target.value)} required placeholder={ph}
                  className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all"
                  style={{ background: "rgba(6,8,22,0.8)", border: "1px solid var(--dm-border)", color: "var(--dm-text)", fontFamily: "var(--font-mono)" }}
                  onFocus={e => (e.target.style.borderColor = "var(--kg-red)")}
                  onBlur={e  => (e.target.style.borderColor = "var(--dm-border)")}
                />
              </div>
            ))}

            {error && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                className="text-xs px-4 py-3 rounded-lg"
                style={{ color: "var(--kg-red)", background: "rgba(232,17,45,0.07)", border: "1px solid rgba(232,17,45,0.25)", fontFamily: "var(--font-mono)" }}>
                {error}
              </motion.p>
            )}

            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 rounded-xl font-black text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed btn-kg-red glow-red"
              style={{ fontSize: "1rem" }}>
              {loading ? "SIGNING IN…" : "ENTER THE GYMNASIUM"}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
            New recruit?{" "}
            <Link href="/signup" className="transition-colors hover:opacity-80" style={{ color: "var(--kg-gold)" }}>
              Create account →
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
}
