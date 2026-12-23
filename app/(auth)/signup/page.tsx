"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import JanbolotMascot from "@/components/mascot/JanbolotMascot";

const SNOW = Array.from({ length: 35 }, (_, i) => {
  const s = (i * 5381 + 77) % 1000;
  return { id: i, left: ((s * 113) % 1000) / 10, dur: 9 + (s % 9), delay: (s % 900) / 100, size: 1 + ((s * 29) % 25) / 10, op: 0.2 + ((s * 13) % 45) / 100 };
});

export default function SignupPage() {
  const [email, setEmail]       = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (username.length < 3) { setError("Username must be at least 3 characters."); setLoading(false); return; }

    if (!isSupabaseConfigured()) {
      setError("Supabase не настроен. Добавь реальные ключи в .env.local");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email, password,
        options: { data: { username }, emailRedirectTo: `${window.location.origin}/auth/callback` },
      });

      if (authError) { setError(authError.message); setLoading(false); return; }
      if (!data.user) { setError("Registration failed. Please try again."); setLoading(false); return; }
      if (data.user.identities?.length === 0) { setError("An account with this email already exists."); setLoading(false); return; }

      const { error: profileError } = await supabase.from("users").insert({
        id: data.user.id, username, xp: 0, streak: 0, elo: 1000, level_score: 0,
      });
      if (profileError && !profileError.message.includes("duplicate")) console.warn("Profile:", profileError.message);

      if (data.session) {
        setSuccess(true); setNeedsConfirm(false);
        setTimeout(() => router.push("/dashboard"), 1500);
      } else {
        setSuccess(true); setNeedsConfirm(true);
      }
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

      {/* Mountains */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-0">
        <svg viewBox="0 0 1440 170" preserveAspectRatio="none" className="w-full" style={{ height: 170 }}>
          <path d="M0,170 L0,125 L110,62 L210,102 L330,38 L450,84 L560,18 L660,68 L755,5 L855,55 L955,0 L1055,48 L1155,8 L1255,55 L1355,18 L1440,45 L1440,170 Z" fill="rgba(10,18,32,0.9)" />
        </svg>
        <svg viewBox="0 0 1440 130" preserveAspectRatio="none" className="w-full absolute bottom-0" style={{ height: 130 }}>
          <path d="M0,130 L0,95 L130,40 L240,82 L370,18 L490,66 L610,2 L720,50 L830,0 L940,44 L1050,0 L1160,46 L1270,10 L1380,48 L1440,24 L1440,130 Z" fill="var(--dm-black)" />
          <path d="M598,14 L610,2 L622,14 Z" fill="rgba(240,244,255,0.28)" />
          <path d="M818,10 L830,0 L842,10 Z" fill="rgba(240,244,255,0.25)" />
        </svg>
      </div>

      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none z-0"
        style={{ background: "radial-gradient(ellipse at 50% 15%, rgba(74,159,255,0.04), transparent 60%)" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 w-full max-w-md py-8">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-3">
            <span className="font-mono text-xs" style={{ color: "var(--dm-muted)" }}>JANBO//</span>
            <span className="font-black" style={{ color: "var(--kg-red)", fontFamily: "var(--font-display)", fontSize: "1.3rem", letterSpacing: "0.05em" }}>DEBUGMIND</span>
          </Link>
          <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
            Your journey on the platform begins here.
          </p>
        </div>

        {!isSupabaseConfigured() && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mb-5 px-4 py-3 rounded-xl text-xs font-mono"
            style={{ background: "rgba(245,197,24,0.07)", border: "1px solid rgba(245,197,24,0.25)", color: "var(--kg-gold)" }}>
            ⚠ Supabase не настроен — добавь ключи в <code className="opacity-70">.env.local</code>
          </motion.div>
        )}

        <div className="dm-card p-8 border-glow-animated" style={{ background: "rgba(11,20,34,0.9)" }}>
          <h1 className="mb-7" style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", color: "var(--dm-text)", letterSpacing: "0.05em" }}>
            JOIN THE RANKS
          </h1>

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8">
              <div className="flex justify-center mb-5">
                <JanbolotMascot size={110} state="victory" />
              </div>
              {needsConfirm ? (
                <>
                  <p className="text-xl mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--dm-blue)", letterSpacing: "0.05em" }}>
                    CHECK YOUR EMAIL
                  </p>
                  <p className="text-xs leading-relaxed mb-5" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                    Confirmation link sent to{" "}
                    <strong style={{ color: "var(--dm-text)" }}>{email}</strong>.<br />
                    Click it to activate your account.
                  </p>
                  <Link href="/login" className="text-xs" style={{ color: "var(--kg-gold)", fontFamily: "var(--font-mono)" }}>
                    Already confirmed? Sign In →
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-xl mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--dm-green)", letterSpacing: "0.05em" }}>
                    WELCOME, {username.toUpperCase()}
                  </p>
                  <p className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
                    Entering the platform…
                  </p>
                </>
              )}
            </motion.div>
          ) : (
            <form onSubmit={handleSignup} className="flex flex-col gap-5">
              {[
                { label: "USERNAME", type: "text",     val: username, set: (v: string) => setUsername(v.toLowerCase().replace(/\s/g, "_")), ph: "snow_leopard", minLen: 3 },
                { label: "EMAIL",    type: "email",    val: email,    set: setEmail,    ph: "you@example.com"  },
                { label: "PASSWORD", type: "password", val: password, set: setPassword, ph: "min 6 chars", minLen: 6 },
              ].map(({ label, type, val, set, ph, minLen }) => (
                <div key={label} className="flex flex-col gap-2">
                  <label className="text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>{label}</label>
                  <input
                    type={type} value={val} onChange={e => set(e.target.value)} required placeholder={ph}
                    minLength={minLen}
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
                {loading ? "CREATING ACCOUNT…" : "BEGIN TRAINING"}
              </motion.button>
            </form>
          )}

          {!success && (
            <p className="mt-6 text-center text-xs" style={{ color: "var(--dm-muted)", fontFamily: "var(--font-mono)" }}>
              Already a warrior?{" "}
              <Link href="/login" className="transition-colors hover:opacity-80" style={{ color: "var(--kg-gold)" }}>
                Sign in →
              </Link>
            </p>
          )}
        </div>
      </motion.div>
    </main>
  );
}
