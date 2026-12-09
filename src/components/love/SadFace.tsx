"use client";

import { motion } from "framer-motion";

/**
 * Emoticon sedih yang hidup: kedip-kedip, nyerah dikit, dan air mata
 * yang jatuh berulang. Semua flat / solid — tanpa gradasi.
 */
export function SadFace({ className = "h-44 w-44" }: { className?: string }) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, 7, 0] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg viewBox="0 0 120 120" role="img" aria-label="wajah sedih" className="h-full w-full">
        {/* muka */}
        <circle cx="60" cy="62" r="44" fill="#EFD9B4" />
        {/* rona pipi */}
        <circle cx="35" cy="71" r="6" fill="#C0492B" opacity="0.18" />
        <circle cx="85" cy="71" r="6" fill="#C0492B" opacity="0.18" />
        {/* alis khawatir */}
        <path d="M36 47 Q44 41 51 46" stroke="#33231A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M69 46 Q76 41 84 47" stroke="#33231A" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* mata yang berkedip */}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
          transition={{
            duration: 0.35,
            times: [0, 0.6, 0.8, 1],
            repeat: Infinity,
            repeatDelay: 3.4,
            delay: 1.2,
          }}
        >
          <ellipse cx="45" cy="59" rx="4.4" ry="6" fill="#33231A" />
          <ellipse cx="75" cy="59" rx="4.4" ry="6" fill="#33231A" />
        </motion.g>
        {/* mulut melengkung sedih */}
        <path d="M47 85 Q60 73 73 85" stroke="#33231A" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* air mata berulang */}
        {[45, 75].map((cx, i) => (
          <motion.g
            key={cx}
            animate={{ y: [0, 40], opacity: [0, 0.85, 0.85, 0] }}
            transition={{
              duration: 1.7,
              times: [0, 0.12, 0.8, 1],
              repeat: Infinity,
              delay: 0.7 + i * 0.9,
              ease: "easeIn",
            }}
          >
            <ellipse cx={cx} cy="67" rx="4" ry="6.5" fill="#C0492B" />
          </motion.g>
        ))}
      </svg>
    </motion.div>
  );
}
