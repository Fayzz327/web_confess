"use client";

import { motion } from "framer-motion";
import { VolumeX } from "lucide-react";
import { useLove } from "@/lib/love-store";

/** Tombol musik pojok kanan atas — equalizer kecil gerak pas musik nyala */
export function MusicToggle({ onDark = false }: { onDark?: boolean }) {
  const { musicOn, musicToggle } = useLove();

  return (
    <motion.button
      type="button"
      onClick={musicToggle}
      aria-label={musicOn ? "matikan musik latar" : "nyalakan musik latar"}
      title={musicOn ? "matikan musik" : "nyalakan musik"}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1, duration: 0.5 }}
      whileTap={{ scale: 0.9 }}
      className={`fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full transition-colors md:right-6 md:top-6 ${
        onDark
          ? "bg-[#FBF2E4] text-[var(--love-accent)] hover:bg-[#F3E5CB]"
          : "bg-[var(--love-accent)] text-[#FBF2E4] hover:bg-[var(--love-accent-deep)]"
      }`}
    >
      {musicOn ? (
        <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-[3px] rounded-full bg-current"
              initial={{ height: 5 }}
              animate={{ height: [5, 14, 7, 12, 5] }}
              transition={{ duration: 1.05, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
            />
          ))}
        </span>
      ) : (
        <VolumeX size={18} aria-hidden="true" />
      )}
    </motion.button>
  );
}
