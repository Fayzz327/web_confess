"use client";

import { motion } from "framer-motion";
import { CONFIG } from "@/config/love";
import { useLove } from "@/lib/love-store";
import { playSad, playPop } from "@/lib/audio";
import { TypingBubble } from "./TypingBubble";

/* Halaman pertama dibuka dengan gelembung chat yang diketik live
   (kayak nonton aku ngetik pesan buat kamu), bukan hiasan hati.
   Tipografi tetap rapih, garis bawah tetap digambar sekali aja. */

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.75 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] as const } },
};

export function PhaseGate({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  const musicStart = useLove((s) => s.musicStart);

  const yes = () => {
    musicStart();
    playPop(620);
    onYes();
  };

  return (
    <section className="relative flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* gelembung chat yang diketik live */}
      <TypingBubble lines={CONFIG.gate.bubbleLines} hint={CONFIG.gate.bubbleHint} />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mt-9 flex w-full max-w-2xl flex-col items-center sm:mt-10"
      >
        <motion.h1
          variants={item}
          className="font-display text-[clamp(2.45rem,9vw,5rem)] font-semibold leading-[1.05] tracking-tight text-[var(--love-ink)]"
        >
          lagi{" "}
          <em className="relative italic text-[var(--love-accent)]">
            senggang
            {/* garis bawah "tangan sendiri" yang digambar sekali aja */}
            <svg
              viewBox="0 0 120 12"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.1em] left-0 h-[0.16em] w-full overflow-visible"
              aria-hidden="true"
              focusable="false"
            >
              <motion.path
                d="M4 8 C 26 3, 48 10, 70 6 S 104 4, 116 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 1.45, duration: 0.9, ease: "easeOut" }}
              />
            </svg>
          </em>{" "}
          ga?
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-md text-balance text-[15px] leading-relaxed text-[var(--love-ink-soft)] sm:text-base"
        >
          {CONFIG.gate.subtitle}
        </motion.p>

        <motion.div variants={item} className="mt-11 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <motion.button
            type="button"
            onClick={yes}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="min-h-[52px] rounded-full bg-[var(--love-accent)] px-10 py-4 text-[15px] font-semibold text-[#FBF2E4] transition-colors hover:bg-[var(--love-accent-deep)]"
          >
            {CONFIG.gate.yesLabel}
          </motion.button>
          <motion.button
            type="button"
            onClick={() => {
              playSad();
              onNo();
            }}
            whileTap={{ scale: 0.97 }}
            className="min-h-[52px] rounded-full px-8 py-4 text-[15px] font-medium text-[var(--love-ink-soft)] underline decoration-[var(--love-ink-soft)]/40 underline-offset-8 transition-colors hover:text-[var(--love-ink)] hover:decoration-[var(--love-ink)]/60"
          >
            {CONFIG.gate.noLabel}
          </motion.button>
        </motion.div>

        <motion.p
          variants={item}
          className="mt-12 text-[11px] italic text-[var(--love-ink-soft)]/70"
        >
          {CONFIG.gate.musicHint}
        </motion.p>
      </motion.div>
    </section>
  );
}
