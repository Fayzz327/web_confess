"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { CONFETTI_COLORS, CONFIG, RAINBOW } from "@/config/love";
import { AmbientShapes } from "./AmbientShapes";
import { Typewriter } from "./Typewriter";

type Chapter = (typeof CONFIG.chapters)[number];

/* warna tiap bab — diambil bergilir dari palet rainbow */
const chapterColor = (i: number) => RAINBOW[i % RAINBOW.length];

/* motif titik tiga warna — pengganti simbol hati */
const DOT_TRIO = ["#E93D82", "#FFC53D", "#12A594"];

export function PhaseStory({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [doneStep, setDoneStep] = useState(-1);
  const firedRef = useRef(false);
  const chapter: Chapter = CONFIG.chapters[step];
  const isLast = step === CONFIG.chapters.length - 1;
  const isConfess = chapter.kind === "confess";

  // confetti kecil pas momen confess pertama kali muncul
  useEffect(() => {
    if (chapter.kind !== "confess" || firedRef.current) return;
    firedRef.current = true;
    const t = setTimeout(() => {
      confetti({
        particleCount: 90,
        spread: 78,
        startVelocity: 36,
        origin: { y: 0.42 },
        colors: CONFETTI_COLORS,
      });
    }, 700);
    return () => clearTimeout(t);
  }, [chapter.kind, step]);

  const next = () => {
    if (isLast) onComplete();
    else setStep((s) => s + 1);
  };

  // delay tombol untuk bab "list": tunggu semua itemnya muncul
  const listDelay = chapter.kind === "list" ? (chapter.items?.length ?? 0) * 0.45 + 1.1 : 0;
  const showButton = chapter.kind === "list" ? true : doneStep === step;

  return (
    <section className="relative flex flex-1 flex-col justify-center px-6 py-16">
      {/* latar: bentuk-bentuk kecil warna-warni naik pelan */}
      <AmbientShapes count={7} maxSize={42} colors={RAINBOW} />

      <div className="mx-auto w-full max-w-2xl">
        {/* titik progres bab — warna tiap bab beda */}
        <div className="mb-12 flex items-center justify-center gap-3" aria-hidden="true">
          {CONFIG.chapters.map((c, i) => (
            <motion.div
              key={c.eyebrow}
              className={`h-2 rounded-full transition-all duration-500 ${
                i < step
                  ? "w-2 opacity-50"
                  : i === step
                    ? "w-8 opacity-100"
                    : "w-2 bg-[var(--love-ink)]/15 opacity-100"
              }`}
              style={
                i <= step
                  ? { backgroundColor: chapterColor(i) }
                  : undefined
              }
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={step}
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -26 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--love-ink-soft)]">
              <span
                className="inline-block h-[7px] w-[7px] rounded-full"
                style={{ backgroundColor: chapterColor(step) }}
                aria-hidden="true"
              />
              {chapter.eyebrow}
            </p>

            {isConfess ? (
              /* ---- BAB CONFESS: kata-kata jatuh satu-satu, tiap kata warna sendiri ---- */
              <div className="mt-5">
                <h2 className="text-balance font-display text-[clamp(2.6rem,10vw,5.2rem)] font-semibold leading-[1.05] tracking-tight">
                  {chapter.title.split(" ").map((word, i) => (
                    <motion.span
                      key={`${word}-${i}`}
                      className="mr-[0.28em] inline-block"
                      style={{ color: RAINBOW[i % RAINBOW.length] }}
                      initial={{ opacity: 0, y: 46, rotate: i % 2 === 0 ? -4 : 4 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      transition={{ delay: 0.25 + i * 0.22, type: "spring", stiffness: 210, damping: 16 }}
                    >
                      {word}
                    </motion.span>
                  ))}
                </h2>
                {/* tiga titik warna yang mantul-mantul pelan */}
                <motion.div
                  className="mt-8 flex items-center justify-center gap-2.5"
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.15, duration: 0.5 }}
                >
                  {DOT_TRIO.map((c, i) => (
                    <motion.span
                      key={c}
                      className="block rounded-full"
                      style={{ backgroundColor: c, width: i === 1 ? 20 : 14, height: i === 1 ? 20 : 14 }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1, y: [0, -7, 0] }}
                      transition={{
                        scale: { delay: 1.2 + i * 0.12, type: "spring", stiffness: 280, damping: 13 },
                        y: { duration: 0.85, repeat: Infinity, delay: 0.2 + i * 0.15, ease: "easeInOut" },
                      }}
                    />
                  ))}
                </motion.div>
              </div>
            ) : (
              /* ---- BAB TEKS BIASA ---- */
              <h2 className="mt-5 text-balance font-display text-[clamp(1.9rem,6.5vw,3.4rem)] font-semibold leading-[1.12] tracking-tight text-[var(--love-ink)]">
                {chapter.title}
              </h2>
            )}

            {chapter.kind === "list" ? (
              /* ---- BAB DAFTAR ---- */
              <div className="mt-9">
                <ul className="space-y-5">
                  {chapter.items?.map((it, i) => (
                    <motion.li
                      key={i}
                      className="flex items-start gap-4 text-[15px] leading-relaxed text-[var(--love-ink)]/90 sm:text-base"
                      initial={{ opacity: 0, x: -22 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + i * 0.45, duration: 0.6 }}
                    >
                      <span className="mt-[8px] h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: RAINBOW[(i + 1) % RAINBOW.length] }} aria-hidden="true" />
                      <span>{it}</span>
                    </motion.li>
                  ))}
                </ul>
                {chapter.closing && (
                  <motion.p
                    className="mt-8 text-[15px] italic text-[var(--love-ink-soft)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 + (chapter.items?.length ?? 0) * 0.45 + 0.3 }}
                  >
                    {chapter.closing}
                  </motion.p>
                )}
              </div>
            ) : (
              /* ---- BAB PARAGRAF: efek ketikan ---- */
              <Typewriter
                text={chapter.body ?? ""}
                onDone={() => setDoneStep(step)}
                className="mt-7 max-w-xl text-[15px] leading-[1.9] text-[var(--love-ink)]/85 sm:text-lg"
              />
            )}

            {/* tombol lanjut */}
            <div className="mt-12">
              <AnimatePresence>
                {showButton && (
                  <motion.button
                    type="button"
                    onClick={next}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: chapter.kind === "list" ? listDelay : 0.25,
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="min-h-[52px] rounded-full bg-[var(--love-accent)] px-10 py-4 text-[15px] font-semibold text-[#FBF2E4] transition-colors hover:bg-[var(--love-accent-deep)]"
                  >
                    {isLast ? CONFIG.lastNextLabel : CONFIG.nextLabel}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
