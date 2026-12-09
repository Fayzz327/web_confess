"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Check, Send } from "lucide-react";
import { CONFETTI_COLORS, CONFIG, RAINBOW } from "@/config/love";
import { playChime, playPop } from "@/lib/audio";
import { AmbientShapes } from "./AmbientShapes";

/* tiga titik warna kecil, pengganti hati besar yang berdenyut (biar gak alay) */
const DOT_TRIO = ["#E93D82", "#FFC53D", "#12A594"];

function fireFinale() {
  const common = { colors: CONFETTI_COLORS, ticks: 220 };
  // meriam kiri & kanan
  confetti({ ...common, particleCount: 70, angle: 60, spread: 58, startVelocity: 55, origin: { x: 0, y: 0.72 } });
  confetti({ ...common, particleCount: 70, angle: 120, spread: 58, startVelocity: 55, origin: { x: 1, y: 0.72 } });
  setTimeout(() => {
    confetti({ ...common, particleCount: 55, spread: 110, origin: { y: 0.45, x: 0.5 }, scalar: 1.1 });
  }, 380);
  setTimeout(() => {
    confetti({ ...common, particleCount: 45, angle: 70, spread: 60, origin: { x: 0, y: 0.6 } });
    confetti({ ...common, particleCount: 45, angle: 110, spread: 60, origin: { x: 1, y: 0.6 } });
  }, 1100);
}

/* =============================================================
 * SENYUM-METER: mini interaksi pengganti countdown.
 * Kamu geser bulatannya, reaksi teksnya ganti sesuai level.
 * Pakai input range asli (disembunyiin) biar keyboard & sentuhan jalan.
 * ============================================================= */
function SmileMeter() {
  const smile = CONFIG.finale.smile;
  const [value, setValue] = useState(50);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const maxFired = useRef(false);

  const level = Math.min(4, Math.floor(value / 20));
  const reaction = touched ? smile.levels[level] : null;

  const update = (v: number) => {
    setValue(v);
    if (!touched) {
      setTouched(true);
      playPop(480);
    }
    // sampe ujung: perayaan kecil pas paling senyum
    if (v >= 100 && !maxFired.current) {
      maxFired.current = true;
      playChime();
      const el = trackRef.current;
      if (el && typeof window !== "undefined") {
        const rect = el.getBoundingClientRect();
        confetti({
          particleCount: 40,
          spread: 72,
          startVelocity: 24,
          scalar: 0.85,
          colors: CONFETTI_COLORS,
          origin: {
            x: (rect.left + (rect.width * v) / 100) / window.innerWidth,
            y: rect.top / window.innerHeight,
          },
        });
      }
    } else if (v < 90) {
      maxFired.current = false;
    }
  };

  const KNOB = 26;

  return (
    <div className="mt-14 w-full max-w-[360px]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#FBF2E4]/60">
        {smile.eyebrow}
      </p>
      <p className="mt-3 font-display text-[clamp(1.35rem,4.6vw,1.8rem)] italic leading-snug text-[#FBF2E4]">
        {smile.question}
      </p>

      {/* rel slider: input range asli di atasnya, visualnya kita yang gambar */}
      <div ref={trackRef} className="relative mt-9 h-12 w-full touch-none">
        {/* rel */}
        <span
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#FBF2E4]/25"
          style={{ left: KNOB / 2, right: KNOB / 2 }}
        />
        {/* isi rel */}
        <span
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#FBF2E4] transition-[width] duration-100 ease-out"
          style={{ left: KNOB / 2, width: `calc((100% - ${KNOB}px) * ${value / 100})` }}
        />
        {/* bulatan */}
        <span
          className={`absolute top-1/2 flex items-center justify-center rounded-full bg-[#FBF2E4] transition-[left] duration-100 ease-out ${
            dragging ? "scale-[1.18]" : ""
          }`}
          style={{
            left: `calc((100% - ${KNOB}px) * ${value / 100})`,
            width: KNOB,
            height: KNOB,
            transform: "translate(-50%, -50%)",
          }}
        >
          <span
            className="h-[7px] w-[7px] rounded-full"
            style={{ background: DOT_TRIO[level % DOT_TRIO.length] }}
          />
        </span>
        {/* input asli: transparan, nyerupain area slider */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-label={smile.question}
          onChange={(e) => update(Number(e.target.value))}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onBlur={() => setDragging(false)}
          onKeyDown={() => setDragging(true)}
          onKeyUp={() => setDragging(false)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>

      {/* label ujung */}
      <div className="mt-1 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em] text-[#FBF2E4]/55">
        <span>{smile.minLabel}</span>
        <span>{smile.maxLabel}</span>
      </div>

      {/* reaksi teks yang ganti-ganti */}
      <div className="mt-5 flex min-h-[3.2rem] items-start justify-center px-2 text-center">
        <AnimatePresence mode="wait">
          {reaction === null ? (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[13px] italic text-[#FBF2E4]/45"
            >
              geser dulu bulatannya, pelan-pelan aja.
            </motion.p>
          ) : (
            <motion.p
              key={reaction}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="text-[14px] leading-relaxed text-[#FBF2E4]/85"
            >
              {reaction}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function PhaseFinale() {
  const firedRef = useRef(false);
  const firedAt = useRef(0);

  // ---- confetti sambutan ----
  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    firedAt.current = Date.now();
    const t = setTimeout(fireFinale, 450);
    return () => clearTimeout(t);
  }, []);

  // ---- form balasan ----
  const [custom, setCustom] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  const send = async (kind: "chip" | "text", body: string) => {
    const clean = body.trim();
    if (!clean || sending || sent) return;
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, body: clean.slice(0, 500) }),
      });
      if (!res.ok) throw new Error("gagal");
      setSent(true);
      playChime();
      // perayaan mini kalau udah lebih dari 2 detik dari confetti pertama
      if (Date.now() - firedAt.current > 2000) fireFinale();
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      {/* latar: titik & percikan warna kecil yang naik pelan, kalem */}
      <AmbientShapes count={13} maxSize={20} colors={RAINBOW} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex w-full max-w-xl flex-col items-center"
      >
        {/* tiga titik warna: kecil, cukup. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="flex items-center gap-1.5"
          aria-hidden="true"
        >
          {DOT_TRIO.map((c, i) => (
            <motion.span
              key={c}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.18 + i * 0.1 }}
              className="rounded-full"
              style={{ background: c, width: i === 1 ? 12 : 9, height: i === 1 ? 12 : 9 }}
            />
          ))}
        </motion.div>

        <h2 className="mt-8 text-balance font-display text-[clamp(2rem,7.5vw,3.6rem)] font-semibold leading-[1.08] tracking-tight text-[#FBF2E4]">
          {CONFIG.finale.title}
        </h2>

        {/* ---- senyum-meter (pengganti countdown) ---- */}
        <SmileMeter />

        {/* ---- balasan ---- */}
        <div className="mt-14 w-full max-w-md">
          {!sent ? (
            <>
              <p className="font-display text-xl italic text-[#FBF2E4]">
                {CONFIG.finale.replyTitle}
              </p>
              <p className="mt-2 text-sm text-[#FBF2E4]/70">{CONFIG.finale.replySubtitle}</p>

              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {CONFIG.finale.chips.map((chip, i) => (
                  <motion.button
                    key={chip}
                    type="button"
                    disabled={sending}
                    onClick={() => void send("chip", chip)}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.08 }}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.93 }}
                    className="min-h-[44px] rounded-full border border-[#FBF2E4]/45 px-5 py-2.5 text-[13px] font-medium text-[#FBF2E4] transition-colors hover:bg-[#FBF2E4] hover:text-[var(--love-accent)] disabled:opacity-50"
                  >
                    {chip}
                  </motion.button>
                ))}
              </div>

              <div className="mt-7 flex flex-col items-center gap-4">
                <textarea
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder={CONFIG.finale.textareaPlaceholder}
                  rows={2}
                  maxLength={500}
                  aria-label="tulis balasanmu sendiri"
                  className="w-full resize-none border-b bg-transparent px-1 py-2.5 text-center text-[15px] leading-relaxed text-[#FBF2E4] placeholder:text-[#FBF2E4]/45 focus:border-[#FBF2E4] focus:outline-none"
                  style={{ borderBottomWidth: 1.5, borderColor: "rgba(251,242,228,0.4)" }}
                />
                <motion.button
                  type="button"
                  onClick={() => void send("text", custom)}
                  disabled={!custom.trim() || sending || sent}
                  whileHover={custom.trim() ? { scale: 1.03 } : undefined}
                  whileTap={custom.trim() ? { scale: 0.96 } : undefined}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#FBF2E4] px-9 py-4 text-[15px] font-semibold text-[var(--love-accent)] transition-opacity disabled:opacity-35"
                >
                  {sending ? (
                    CONFIG.finale.sendingLabel
                  ) : (
                    <>
                      <Send size={16} aria-hidden="true" />
                      {CONFIG.finale.sendLabel}
                    </>
                  )}
                </motion.button>
                {error && (
                  <p className="text-xs text-[#FBF2E4]/80" role="alert">
                    {CONFIG.finale.sendError}
                  </p>
                )}
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="flex flex-col items-center"
            >
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.1 }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF2E4] text-[var(--love-accent)]"
              >
                <Check size={22} aria-hidden="true" />
              </motion.span>
              <p className="mt-5 font-display text-2xl italic text-[#FBF2E4]">
                {CONFIG.finale.sentText}
              </p>
              <p className="mt-2 text-sm text-[#FBF2E4]/70">{CONFIG.finale.sentSub}</p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setCustom("");
                }}
                className="mt-6 text-xs text-[#FBF2E4]/60 underline decoration-dotted underline-offset-4 transition-colors hover:text-[#FBF2E4]"
              >
                {CONFIG.finale.sentAgainLabel}
              </button>
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-16 text-[11px] uppercase tracking-[0.22em] text-[#FBF2E4]/45"
        >
          {CONFIG.footerText}
        </motion.div>
      </motion.div>
    </section>
  );
}
