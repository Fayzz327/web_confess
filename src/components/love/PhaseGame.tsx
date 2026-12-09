"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { ArrowLeft } from "lucide-react";

import { CONFETTI_COLORS, CONFIG, RAINBOW } from "@/config/love";
import { playChime, playPop } from "@/lib/audio";
import { AmbientShapes } from "./AmbientShapes";
import { SparkIcon, StarIcon } from "./icons";
import { GamePalet } from "./games/GamePalet";
import { GameCocok } from "./games/GameCocok";
import { GameLedak } from "./games/GameLedak";

/* ==========================================================================
   HUB MINI GAME — "pilih dulu game-nya"
   Tiga game seru: palet perasaan (tangkep), hati kembar (cocok-cocokan),
   ledakin hati (tap cepat). Pilih salah satu → main → menang → lanjut ke
   cerita (atau coba game lain dulu). Semua tile flat solid warna-warni.
   ========================================================================== */

type GameId = "palet" | "cocok" | "ledak";

const PALET = CONFIG.games.palet;
const COCOK = CONFIG.games.cocok;
const LEDAK = CONFIG.games.ledak;

const GAME_LIST: { id: GameId; name: string; tagline: string; color: string }[] = [
  { id: "palet", name: PALET.name, tagline: PALET.tagline, color: PALET.color },
  { id: "cocok", name: COCOK.name, tagline: COCOK.tagline, color: COCOK.color },
  { id: "ledak", name: LEDAK.name, tagline: LEDAK.tagline, color: LEDAK.color },
];

/* ---------- preview animasi tiap tile ---------- */

function PaletPreview() {
  const colors = ["#E93D82", "#FFC53D", "#12A594"];
  return (
    <div className="flex items-center justify-center gap-2">
      {colors.map((c, i) => (
        <motion.span
          key={c}
          className="block rounded-full"
          style={{ backgroundColor: c, width: i === 1 ? 24 : 17, height: i === 1 ? 24 : 17 }}
          animate={{ y: [0, -9, 0] }}
          transition={{ duration: 1.15, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function CocokPreview() {
  return (
    <div className="flex items-center justify-center">
      <motion.div
        className="-mr-3 flex h-[46px] w-[34px] items-center justify-center rounded-lg bg-[#FBF2E4]"
        animate={{ y: [0, -6, 0], rotate: [-8, -12, -8] }}
        transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="font-display text-lg font-semibold text-[var(--love-accent)]">?</span>
      </motion.div>
      <motion.div
        className="z-10 flex h-[46px] w-[34px] items-center justify-center rounded-lg bg-[#FBF2E4]"
        animate={{ y: [0, -6, 0], rotate: [8, 12, 8] }}
        transition={{ duration: 1.3, repeat: Infinity, delay: 0.15, ease: "easeInOut" }}
      >
        <StarIcon style={{ width: 18, height: 18, color: "#E93D82" }} />
      </motion.div>
    </div>
  );
}

function LedakPreview() {
  return (
    <div className="relative flex items-center justify-center">
      <motion.span
        className="block rounded-full bg-[#FBF2E4]"
        style={{ width: 28, height: 28 }}
        animate={{ scale: [1, 1.3, 0.85, 1] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="absolute -right-4 -top-1"
        animate={{ rotate: [0, 90, 180], scale: [0.7, 1, 0.7] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <StarIcon style={{ width: 12, height: 12, color: "#FFC53D" }} />
      </motion.span>
      <motion.span
        className="absolute -left-4 -bottom-1"
        animate={{ rotate: [180, 90, 0], scale: [0.7, 1, 0.7] }}
        transition={{ duration: 1.4, repeat: Infinity, delay: 0.2, ease: "easeInOut" }}
      >
        <SparkIcon style={{ width: 12, height: 12, color: "#FBF2E4" }} />
      </motion.span>
    </div>
  );
}

const PREVIEWS = {
  palet: PaletPreview,
  cocok: CocokPreview,
  ledak: LedakPreview,
} as const;

type PreviewFn = (typeof PREVIEWS)[GameId];

export function PhaseGame({ onComplete }: { onComplete: () => void }) {
  const [selected, setSelected] = useState<GameId | null>(null);
  const [done, setDone] = useState(false);
  const [tint, setTint] = useState("#faf1e3");

  const pick = (id: GameId) => {
    playPop(660);
    setSelected(id);
    setDone(false);
  };

  const backToHub = () => {
    setSelected(null);
    setDone(false);
    setTint("#faf1e3");
  };

  const win = (color: string) => {
    setTint(color);
    setDone(true);
    playChime();
    const colors = CONFETTI_COLORS;
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors });
    window.setTimeout(
      () =>
        confetti({
          particleCount: 60,
          angle: 60,
          spread: 60,
          startVelocity: 55,
          origin: { x: 0, y: 0.72 },
          colors,
        }),
      280
    );
    window.setTimeout(
      () =>
        confetti({
          particleCount: 60,
          angle: 120,
          spread: 60,
          startVelocity: 55,
          origin: { x: 1, y: 0.72 },
          colors,
        }),
      430
    );
  };

  const Preview: PreviewFn | null = selected ? PREVIEWS[selected] : null;

  return (
    <section
      style={done ? { backgroundColor: tint } : undefined}
      className="relative flex flex-1 flex-col overflow-hidden px-6 pb-6 pt-10 transition-[background-color] duration-700 sm:pt-12"
    >
      {/* latar: bentuk-bentuk kecil warna-warni naik pelan */}
      <AmbientShapes count={10} maxSize={40} colors={RAINBOW} />

      <AnimatePresence mode="wait">
      {selected === null ? (
        /* ================= HUB: PILIH GAME ================= */
        <motion.div
          key="hub"
          className="relative z-10 flex flex-1 flex-col items-center justify-center text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--love-ink-soft)]">
            {CONFIG.game.eyebrow}
          </p>
          <h2 className="mt-3 text-balance font-display text-[clamp(1.9rem,7vw,3.4rem)] font-semibold leading-tight text-[var(--love-ink)]">
            {CONFIG.game.title}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[var(--love-ink-soft)]">
            {CONFIG.game.subtitle}
          </p>

          {/* tiga game — tile flat warna-warni */}
          <div className="mt-9 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
            {GAME_LIST.map((g, i) => {
              const GamePreview = PREVIEWS[g.id];
              return (
                <motion.button
                  key={g.id}
                  type="button"
                  data-game={g.id}
                  onClick={() => pick(g.id)}
                  initial={{ opacity: 0, y: 30, rotate: i % 2 === 0 ? -2 : 2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ delay: 0.15 + i * 0.12, type: "spring", stiffness: 240, damping: 18 }}
                  whileHover={{ y: -7, rotate: i % 2 === 0 ? -1.5 : 1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex min-h-[54px] w-full cursor-pointer flex-row items-center gap-4 rounded-[1.75rem] px-5 py-4 text-left sm:min-h-[200px] sm:flex-col sm:justify-center sm:gap-3 sm:py-6"
                  style={{ backgroundColor: g.color }}
                >
                  {/* area preview ikon */}
                  <motion.div
                    className="flex h-14 w-14 shrink-0 items-center justify-center sm:h-20 sm:w-20"
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <GamePreview />
                  </motion.div>
                  <div className="sm:text-center">
                    <p className="font-display text-lg font-semibold text-[#FBF2E4] sm:text-xl">{g.name}</p>
                    <p className="mt-0.5 text-[12px] leading-snug text-[#FBF2E4]/85 sm:mt-1">{g.tagline}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <p className="mt-6 text-[11px] italic text-[var(--love-ink-soft)]/70">{CONFIG.game.pickHint}</p>

          {/* pintu darurat */}
          <button
            type="button"
            onClick={onComplete}
            className="mt-5 text-xs text-[var(--love-ink-soft)]/70 underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--love-ink)]"
          >
            {CONFIG.game.skipLabel}
          </button>
        </motion.div>
      ) : (
        /* ================= ARENA GAME TERPILIH ================= */
        <motion.div
          key={selected}
          className="relative z-10 flex flex-1 flex-col"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.4 }}
        >
          {/* bar atas: balik ke hub */}
          <div className="mb-1 flex items-center justify-between">
            <button
              type="button"
              onClick={backToHub}
              disabled={done}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--love-ink-soft)] transition-colors hover:text-[var(--love-ink)] disabled:opacity-0"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              {CONFIG.game.changeLabel}
            </button>
            {Preview && (
              <span
                className="hidden h-7 w-7 items-center justify-center rounded-full sm:flex"
                style={{ backgroundColor: GAME_LIST.find((g) => g.id === selected)?.color }}
              >
                <span className="scale-[0.45]">
                  <Preview />
                </span>
              </span>
            )}
          </div>

          <div className="relative flex flex-1 flex-col">
            {selected === "palet" && <GamePalet onWin={win} />}
            {selected === "cocok" && <GameCocok onWin={win} />}
            {selected === "ledak" && <GameLedak onWin={win} />}

            {/* pintu darurat kalau gak jadi main */}
            {!done && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={onComplete}
                  className="text-xs text-[var(--love-ink-soft)]/70 underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--love-ink)]"
                >
                  {CONFIG.game.skipLabel}
                </button>
              </div>
            )}
          </div>

          {/* panel menang — menimpa game dengan rona warna game */}
          <AnimatePresence>
            {done && (
              <motion.div
                key="done"
                className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
                style={{ backgroundColor: tint }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45 }}
              >
                <motion.div
                  className="flex flex-wrap items-center justify-center gap-2.5"
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }}
                >
                  {RAINBOW.slice(0, 6).map((c, i) => (
                    <motion.span
                      key={c}
                      variants={{
                        hidden: { y: 10, opacity: 0, scale: 0.5 },
                        show: { y: 0, opacity: 1, scale: 1 },
                      }}
                      transition={{ type: "spring", stiffness: 320, damping: 12 }}
                      className="block"
                    >
                      {i % 3 === 2 ? (
                        <span
                          className="block rounded-full"
                          style={{ backgroundColor: c, width: 22, height: 22 }}
                          aria-hidden="true"
                        />
                      ) : i % 3 === 1 ? (
                        <SparkIcon style={{ width: 30, height: 30, color: c }} />
                      ) : (
                        <StarIcon style={{ width: 30, height: 30, color: c }} />
                      )}
                    </motion.span>
                  ))}
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="mt-7 font-display text-3xl font-semibold text-[var(--love-ink)] sm:text-4xl"
                >
                  {CONFIG.game.doneTitle}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 max-w-sm text-[15px] text-[var(--love-ink-soft)]"
                >
                  {CONFIG.game.doneSubtitle}
                </motion.p>
                <motion.button
                  type="button"
                  onClick={onComplete}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="mt-9 min-h-[52px] rounded-full bg-[var(--love-accent)] px-10 py-4 text-[15px] font-semibold text-[#FBF2E4] transition-colors hover:bg-[var(--love-accent-deep)]"
                >
                  {CONFIG.game.doneButton}
                </motion.button>
                <motion.button
                  type="button"
                  onClick={backToHub}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="mt-4 text-xs text-[var(--love-ink-soft)]/80 underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--love-ink)]"
                >
                  {CONFIG.game.doneOtherLabel}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
      </AnimatePresence>
    </section>
  );
}
