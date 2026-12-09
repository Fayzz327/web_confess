"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

/**
 * Latar ambient yang tenang: titik kecil, cincin tipis, dan percikan bintang
 * yang naik pelan muter pelan. Warna-warni tapi kalem, gak ada simbol hati
 * (biar gak monoton & gak alay).
 * Posisi dan bentuk pakai pseudo-random deterministik biar gak ada hydration mismatch.
 */

type ShapeKind = "dot" | "ring" | "spark";

const KINDS: ShapeKind[] = ["dot", "dot", "dot", "ring", "spark", "spark"];

function seeded(seed: number, min: number, max: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const r = x - Math.floor(x);
  return min + r * (max - min);
}

function Spark({ color }: { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ color }}>
      <path
        d="M12 1.5 C12.8 8.2 15.8 11.2 22.5 12 C15.8 12.8 12.8 15.8 12 22.5 C11.2 15.8 8.2 12.8 1.5 12 C8.2 11.2 11.2 8.2 12 1.5 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AmbientShapes({
  count = 10,
  maxSize = 40,
  className = "text-[#C0492B] opacity-[0.06]",
  colors,
}: {
  count?: number;
  maxSize?: number;
  /** dipakai kalau gak ada colors: satu warna kalem (misal tinta di latar krem) */
  className?: string;
  /** kalau diisi, bentuk-bentuknya muncul warna-warni (mode colorful) */
  colors?: string[];
}) {
  const shapes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const kind = KINDS[Math.floor(seeded(i + 9, 0, KINDS.length - 0.001))];
        const minSize = kind === "dot" ? 7 : kind === "ring" ? 9 : 10;
        return {
          kind,
          left: seeded(i + 1, 3, 90),
          size: seeded(i + 20, minSize, maxSize),
          dur: seeded(i + 40, 14, 26),
          delay: seeded(i + 60, 0, 12),
          drift: seeded(i + 80, -42, 42),
          color: colors && colors.length ? colors[(i * 2 + 1) % colors.length] : undefined,
        };
      }),
    [count, maxSize, colors]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {shapes.map((s, i) => (
        <motion.div
          key={i}
          className={`absolute top-full ${s.color ? "" : className}`}
          style={{ left: `${s.left}%` }}
          animate={{ y: "-130vh", x: [0, s.drift, 0] }}
          transition={{
            y: { duration: s.dur, delay: s.delay, repeat: Infinity, ease: "linear" },
            x: {
              duration: s.dur / 3,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
            },
          }}
        >
          {/* percikannya muter pelan; titik & hati cukup naik saja */}
          <motion.div
            animate={s.kind === "spark" ? { rotate: 360 } : undefined}
            transition={
              s.kind === "spark"
                ? { duration: s.dur * 1.4, repeat: Infinity, ease: "linear" }
                : undefined
            }
            style={
              s.color
                ? { width: s.size, height: s.size, color: s.color, opacity: 0.18 }
                : { width: s.size, height: s.size }
            }
          >
            {s.kind === "dot" ? (
              <span className="block h-full w-full rounded-full bg-current" />
            ) : s.kind === "ring" ? (
              <span className="block h-full w-full rounded-full border-[2.5px] border-current" />
            ) : (
              <Spark />
            )}
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}
