"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playPop } from "@/lib/audio";

/* ==========================================================================
   GELEMBUNG CHAT PEmbuka: kayak lagi nonton aku nulis pesan buat kamu.
   Dots "..." dulu → teksnya diketik huruf per huruf → selesai, kursor kedip.
   Diketuk → ganti ke pesan iseng berikutnya. Pengganti hati yang dulu
   ngambang di awal halaman (biar gak monoton & gak alay).
   ========================================================================== */

type Phase = "indicating" | "typing" | "done";

export function TypingBubble({
  lines,
  hint,
}: {
  lines: string[];
  hint?: string;
}) {
  const safeLines = lines.length > 0 ? lines : ["..."];
  const linesKey = safeLines.join("\n");

  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("indicating");
  const [showHint, setShowHint] = useState(false);
  const firstRunRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
    };

    const text = safeLines[idx % safeLines.length];

    // reset kondisi gelembung dijadwalkan lewat timer biar gak setState
    // sinkron di dalam effect (aturan react-hooks).
    at(0, () => {
      setPhase("indicating");
      setTyped("");
    });

    // pas pertama kali: pelan (biar sempat "ada orang beneran").
    // pas diketuk ganti pesan: lebih cepet & ringan.
    const firstPause = firstRunRef.current ? 900 : 340;
    at(firstPause, () => {
      setPhase("typing");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setTyped(text.slice(0, i));
        if (i >= text.length) {
          setPhase("done");
          if (firstRunRef.current) {
            firstRunRef.current = false;
            setShowHint(true);
          }
          return;
        }
        at(52 + Math.random() * 55, tick);
      };
      tick();
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [idx, linesKey]);

  const tap = () => {
    if (phase !== "done") return;
    playPop(540);
    setIdx((i) => i + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="relative flex flex-col items-center"
    >
      <motion.button
        type="button"
        onClick={tap}
        aria-label="pesan pembuka, ketuk buat ganti isinya"
        whileTap={{ scale: 0.96 }}
        className="relative flex min-h-[54px] min-w-[92px] items-center justify-center rounded-[22px] bg-white px-5 py-3"
      >
        {phase === "indicating" ? (
          // titik-titik "orangnya lagi ngetik"
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="block h-[7px] w-[7px] rounded-full bg-[var(--love-ink)]/35"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.13, ease: "easeInOut" }}
              />
            ))}
          </span>
        ) : (
          <span className="flex items-center gap-[3px] text-[15px] font-medium leading-relaxed text-[var(--love-ink)]">
            <span>{typed}</span>
            {/* kursor: nyala pas ngetik, kedip pelan pas selesai */}
            <motion.span
              aria-hidden="true"
              className="inline-block h-[16px] w-[2px] rounded-full bg-[var(--love-accent)]"
              animate={phase === "done" ? { opacity: [1, 0, 1] } : { opacity: 1 }}
              transition={
                phase === "done"
                  ? { duration: 0.85, repeat: Infinity, ease: "easeInOut" }
                  : undefined
              }
            />
          </span>
        )}

        {/* ekor gelembung */}
        <span
          aria-hidden="true"
          className="absolute -bottom-[6px] left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[4px] bg-white"
        />
      </motion.button>

      {hint && showHint && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-3 text-[10.5px] italic text-[var(--love-ink-soft)]/70"
        >
          {hint}
        </motion.p>
      )}
    </motion.div>
  );
}
