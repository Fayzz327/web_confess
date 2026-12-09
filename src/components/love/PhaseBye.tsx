"use client";

import { motion } from "framer-motion";
import { RAINBOW, CONFIG } from "@/config/love";
import { SadFace } from "./SadFace";
import { AmbientShapes } from "./AmbientShapes";

export function PhaseBye({ onBack }: { onBack: () => void }) {
  return (
    <section className="relative flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      {/* latar: bentuk-bentuk kecil naik pelan banget, biar mellow */}
      <AmbientShapes count={7} maxSize={38} colors={RAINBOW} />

      <motion.div
        initial={{ scale: 0.5, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 170, damping: 15 }}
      >
        <SadFace className="h-40 w-40 sm:h-48 sm:w-48" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10 max-w-xl text-balance font-display text-[clamp(1.7rem,6vw,3rem)] font-medium leading-snug text-[var(--love-ink)]"
      >
        {CONFIG.bye.title}{" "}
        <em className="italic text-[var(--love-accent)]">{CONFIG.bye.titleAccent}</em>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.7 }}
        className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--love-ink-soft)]"
      >
        {CONFIG.bye.subtitle}
      </motion.p>

      <motion.button
        type="button"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className="mt-11 min-h-[52px] rounded-full border border-[var(--love-ink)]/20 px-9 py-4 text-[15px] font-semibold text-[var(--love-ink)] transition-colors hover:border-[var(--love-ink)]/50"
      >
        {CONFIG.bye.backLabel}
      </motion.button>
    </section>
  );
}
