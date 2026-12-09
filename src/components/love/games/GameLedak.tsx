"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { CONFIG, RAINBOW } from "@/config/love";
import { playPop, playSad } from "@/lib/audio";
import { mixHex, textOn } from "@/lib/color";
import { AmbientShapes } from "../AmbientShapes";
import { HeartIcon } from "../HeartIcon";
import { StarIcon } from "../icons";

/* ==========================================================================
   GAME 3 — "LEDAK-IN HATI"
   Hati-hati warna-warni muncul acak — tap secepat kilat sebelum mereka
   kabur! Hati emas = +3, hati abu-abu "ragu" = -2 (jangan!). Lawan jam:
   capai target sebelum 30 detik habis. Makin lama makin deras.
   ========================================================================== */

const G = CONFIG.games.ledak;
const TOTAL_MS = G.seconds * 1000;
const ARENA_BG = mixHex("#faf1e3", G.color, 0.06);
const WIN_TINT = mixHex(mixHex("#faf1e3", G.color, 0.12), "#FFC53D", 0.07);

// tangga pentatonik + 1 — nada naik sesuai warna yang diledak
const POP_FREQ = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7];

type Kind = "color" | "gold" | "ragu";

interface TapHeart {
  id: number;
  x: number; // persen dari lebar arena
  y: number; // persen dari tinggi arena
  size: number;
  kind: Kind;
  color: string;
  ttl: number; // umur dalam ms
  born: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  color: string;
  dx: number;
  dy: number;
  rot: number;
  size: number;
}

interface FloatNote {
  id: number;
  x: number;
  y: number;
  text: string;
  bg: string;
  fg: string;
}

interface ComboView {
  id: number;
  n: number;
  word: string;
  color: string;
}

function timerColor(fracLeft: number) {
  if (fracLeft > 0.5) return "#12A594";
  if (fracLeft > 0.25) return "#F76B15";
  return "#E5484D";
}

export function GameLedak({ onWin }: { onWin: (tint: string) => void }) {
  const [runId, setRunId] = useState(0); // naikin buat reset & restart loop
  const [status, setStatus] = useState<"play" | "over">("play");
  const [score, setScore] = useState(0);
  const [msLeft, setMsLeft] = useState(TOTAL_MS);
  const [hearts, setHearts] = useState<TapHeart[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [notes, setNotes] = useState<FloatNote[]>([]);
  const [combo, setCombo] = useState<ComboView | null>(null);

  const heartsRef = useRef<TapHeart[]>([]);
  const scoreRef = useRef(0);
  const playRef = useRef(true);
  const timers = useRef<number[]>([]);
  const comboHide = useRef<number | null>(null);
  const comboState = useRef({ n: 0, at: -99 });
  const nextId = useRef(0);
  const wonRef = useRef(false);
  const shakeRef = useRef<HTMLDivElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const sparkBurst = useCallback(
    (x: number, y: number, color: string, n: number) => {
      const items: Burst[] = Array.from({ length: n }, () => ({
        id: ++nextId.current,
        x,
        y,
        color: Math.random() < 0.2 ? "#FBF2E4" : color,
        dx: (Math.random() - 0.5) * 170,
        dy: -36 - Math.random() * 130,
        rot: (Math.random() - 0.5) * 280,
        size: 9 + Math.random() * 11,
      }));
      setBursts((prev) => [...prev.slice(-30), ...items]);
      const ids = new Set(items.map((it) => it.id));
      later(() => setBursts((prev) => prev.filter((b) => !ids.has(b.id))), 700);
    },
    [later]
  );

  const floatNote = useCallback(
    (x: number, y: number, text: string, bg: string) => {
      const it: FloatNote = { id: ++nextId.current, x, y, text, bg, fg: textOn(bg) };
      setNotes((prev) => [...prev.slice(-8), it]);
      later(() => setNotes((prev) => prev.filter((n) => n.id !== it.id)), 1000);
    },
    [later]
  );

  const shakeArena = () => {
    const wrap = shakeRef.current;
    if (!wrap) return;
    wrap.classList.remove("arena-shake");
    void wrap.offsetWidth;
    wrap.classList.add("arena-shake");
  };

  const showCombo = (n: number, color: string) => {
    const words = G.comboWords;
    const word = words[Math.min(words.length - 1, Math.max(0, Math.floor((n - 2) / 2)))];
    if (comboHide.current) clearTimeout(comboHide.current);
    setCombo({ id: ++nextId.current, n, word, color });
    comboHide.current = window.setTimeout(() => setCombo(null), 1400);
  };

  /* ---------- loop utama: jam + spawner + bersihin hati kadaluarsa ---------- */
  useEffect(() => {
    const t0 = performance.now();
    let spawnAcc = 0;
    let nextDelay = 640;

    const spawn = (elapsed: number) => {
      const r = Math.random();
      let kind: Kind = "color";
      if (r < G.raguChance) kind = "ragu";
      else if (r < G.raguChance + G.goldenChance) kind = "gold";

      const color =
        kind === "ragu" ? "#a8a29e" : kind === "gold" ? "#FFC53D" : RAINBOW[Math.floor(Math.random() * RAINBOW.length)];
      const size =
        kind === "gold" ? 56 + Math.random() * 10 : kind === "ragu" ? 42 + Math.random() * 8 : 44 + Math.random() * 18;

      heartsRef.current.push({
        id: ++nextId.current,
        x: 9 + Math.random() * 82,
        y: 12 + Math.random() * 72,
        size,
        kind,
        color,
        ttl: 1750 + Math.random() * 550 - Math.min(500, elapsed * 0.006),
        born: performance.now(),
      });
      setHearts(heartsRef.current.slice());
    };

    const id = window.setInterval(() => {
      if (!playRef.current) return;
      const now = performance.now();
      const elapsed = now - t0;
      const left = TOTAL_MS - elapsed;
      setMsLeft(Math.max(0, left));

      // spawn makin deres seiring waktu
      spawnAcc += 100;
      if (spawnAcc >= nextDelay && heartsRef.current.length < 9) {
        spawn(elapsed);
        spawnAcc = 0;
        nextDelay = Math.max(430, 640 - elapsed * 0.011);
      }

      // bersihin hati yang kabur (umurnya habis)
      const alive = heartsRef.current.filter((h) => now - h.born < h.ttl);
      if (alive.length !== heartsRef.current.length) {
        heartsRef.current = alive;
        setHearts(alive.slice());
        comboState.current.n = 0;
        setCombo(null);
      }

      // waktu habis
      if (left <= 0) {
        playRef.current = false;
        if (scoreRef.current >= G.target) {
          if (!wonRef.current) {
            wonRef.current = true;
            heartsRef.current = [];
            setHearts([]);
            setNotes([]);
            setBursts([]);
            onWin(WIN_TINT);
          }
        } else {
          heartsRef.current = [];
          setHearts([]);
          setStatus("over");
        }
      }
    }, 100);

    return () => {
      window.clearInterval(id);
      playRef.current = false;
    };
  }, [runId, onWin]);

  /* ---------- menang cepet: target kecapai sebelum waktu habis ---------- */
  const checkWin = () => {
    if (scoreRef.current >= G.target && !wonRef.current) {
      wonRef.current = true;
      playRef.current = false;
      heartsRef.current = [];
      setHearts([]);
      setNotes([]);
      setBursts([]);
      if (comboHide.current) clearTimeout(comboHide.current);
      setCombo(null);
      onWin(WIN_TINT);
    }
  };

  /* ---------- tap! ---------- */
  const tap = (h: TapHeart) => {
    if (!playRef.current) return;
    // ledak langsung dari daftar
    heartsRef.current = heartsRef.current.filter((x) => x.id !== h.id);
    setHearts(heartsRef.current.slice());
    const nav = navigator as Navigator & { vibrate?: (p: number) => void };
    nav.vibrate?.(12);

    if (h.kind === "ragu") {
      const ns = Math.max(0, scoreRef.current - G.raguPenalty);
      scoreRef.current = ns;
      setScore(ns);
      playSad();
      shakeArena();
      sparkBurst(h.x, h.y, h.color, 5);
      floatNote(h.x, h.y, `-${G.raguPenalty}!`, h.color);
      comboState.current.n = 0;
      setCombo(null);
      return;
    }

    if (h.kind === "gold") {
      const ns = scoreRef.current + G.goldenValue;
      scoreRef.current = ns;
      setScore(ns);
      playPop(1046.5);
      playPop(1318.5);
      sparkBurst(h.x, h.y, h.color, 12);
      floatNote(h.x, h.y, `+${G.goldenValue}!`, h.color);
    } else {
      const ns = scoreRef.current + 1;
      scoreRef.current = ns;
      setScore(ns);
      const ci = RAINBOW.indexOf(h.color);
      playPop(POP_FREQ[Math.max(0, ci)]);
      sparkBurst(h.x, h.y, h.color, 7);
      floatNote(h.x, h.y, "+1", h.color);
    }

    // combo berantai
    const c = comboState.current;
    const now = performance.now();
    c.n = now - c.at < 1600 ? c.n + 1 : 1;
    c.at = now;
    if (c.n >= 2) showCombo(c.n, h.color);

    checkWin();
  };

  /* ---------- restart ---------- */
  const retry = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (comboHide.current) clearTimeout(comboHide.current);
    wonRef.current = false;
    scoreRef.current = 0;
    heartsRef.current = [];
    playRef.current = true;
    setScore(0);
    setHearts([]);
    setNotes([]);
    setBursts([]);
    setCombo(null);
    setMsLeft(TOTAL_MS);
    setStatus("play");
    setRunId((r) => r + 1);
  };

  /* bersihin timer pas komponen cabut */
  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      if (comboHide.current) clearTimeout(comboHide.current);
    };
  }, []);

  const fracLeft = msLeft / TOTAL_MS;
  const reached = score >= G.target;
  const secs = Math.ceil(msLeft / 1000);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientShapes count={8} maxSize={36} colors={RAINBOW} />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* header: skor + target */}
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--love-ink-soft)]">
            ledakin hati
          </p>
          <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] font-semibold text-[var(--love-ink)]/80">
            <span
              className={`rounded-full px-3 py-0.5 tabular-nums transition-colors ${
                reached ? "text-[#FBF2E4]" : "bg-[var(--love-ink)]/[0.07] text-[var(--love-ink)]"
              }`}
              style={reached ? { backgroundColor: G.color } : undefined}
            >
              skor: {score}
            </span>
            <span className="tabular-nums text-[var(--love-ink-soft)]">target: {G.target}</span>
            <span
              className="rounded-full px-3 py-0.5 tabular-nums text-[#FBF2E4]"
              style={{ backgroundColor: timerColor(fracLeft) }}
            >
              {secs}s
            </span>
          </p>
          {/* bar waktu — warnanya berubah pas darurat */}
          <div className="mx-auto mt-2.5 h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-[var(--love-ink)]/[0.08]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: timerColor(fracLeft) }}
              animate={{ width: `${Math.max(0, fracLeft * 100)}%` }}
              transition={{ duration: 0.24, ease: "linear" }}
            />
          </div>
          {/* legenda mini */}
          <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[var(--love-ink-soft)]/80">
            <span className="inline-flex items-center gap-1">
              <HeartIcon style={{ width: 11, height: 11, color: RAINBOW[0] }} />+1
            </span>
            <span className="inline-flex items-center gap-1">
              <StarIcon style={{ width: 11, height: 11, color: "#FFC53D" }} />
              +3
            </span>
            <span className="inline-flex items-center gap-1">
              <HeartIcon style={{ width: 11, height: 11, color: "#a8a29e" }} />-2, jangan!
            </span>
          </p>
        </div>

        {/* arena tap */}
        <div
          className="relative mt-3 flex-1 touch-none select-none overflow-hidden rounded-[2rem]"
          style={{ backgroundColor: ARENA_BG, minHeight: 340 }}
        >
          <div ref={shakeRef} className="absolute inset-0" data-testid="tap-arena">
            {/* hati-hati yang muncul */}
            <AnimatePresence>
              {hearts.map((h) => (
                <motion.button
                  key={h.id}
                  type="button"
                  data-tap-heart={h.id}
                  data-kind={h.kind}
                  aria-label={h.kind === "ragu" ? "hati ragu, jangan di-tap" : "hati, tap!"}
                  className="absolute z-[5] cursor-pointer border-0 bg-transparent p-0"
                  style={{ left: `${h.x}%`, top: `${h.y}%`, width: h.size, height: h.size }}
                  initial={{ scale: 0, x: "-50%", y: "-50%", rotate: -18, opacity: 0 }}
                  animate={{
                    scale: [0, 1.12, 1, 1, 0.75, 0],
                    opacity: [0, 1, 1, 1, 1, 0],
                    rotate: [-18, 5, 0, 0, 9, 14],
                    x: "-50%",
                    y: "-50%",
                  }}
                  exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.16 } }}
                  transition={{ duration: h.ttl / 1000, times: [0, 0.14, 0.24, 0.72, 0.92, 1], ease: "easeOut" }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    tap(h);
                  }}
                >
                  <span className="relative flex h-full w-full items-center justify-center">
                    <HeartIcon className="h-full w-full" style={{ color: h.color }} />
                    {h.kind === "ragu" && (
                      <span className="absolute font-display text-[13px] font-bold text-[#FBF2E4]">?</span>
                    )}
                    {h.kind === "gold" && (
                      <span className="absolute -right-1 -top-1 rotate-12">
                        <StarIcon style={{ width: 15, height: 15, color: "#F76B15" }} />
                      </span>
                    )}
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>

            {/* percikan pas ledak */}
            {bursts.map((p) => (
              <motion.span
                key={p.id}
                className="pointer-events-none absolute z-[6]"
                style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color }}
                initial={{ opacity: 1, scale: 0.5, x: "-50%", y: "-50%", rotate: 0 }}
                animate={{ opacity: 0, scale: 1, x: `calc(-50% + ${p.dx}px)`, y: `calc(-50% + ${p.dy}px)`, rotate: p.rot }}
                transition={{ duration: 0.55 + p.size / 60, ease: "easeOut" }}
              >
                <HeartIcon style={{ width: p.size, height: p.size }} />
              </motion.span>
            ))}

            {/* catatan skor kecil */}
            {notes.map((n) => (
              <motion.span
                key={n.id}
                className="pointer-events-none absolute z-[7] whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold"
                style={{ left: `${n.x}%`, top: `${n.y}%`, backgroundColor: n.bg, color: n.fg }}
                initial={{ opacity: 0, y: "-50%", scale: 0.7, x: "-50%" }}
                animate={{ opacity: [0, 1, 1, 0], y: "-120%", scale: 1, x: "-50%" }}
                transition={{ duration: 0.9, ease: "easeOut", times: [0, 0.12, 0.8, 1] }}
              >
                {n.text}
              </motion.span>
            ))}

            {/* banner combo */}
            <AnimatePresence>
              {combo && (
                <motion.div
                  key={combo.id}
                  className="pointer-events-none absolute left-1/2 top-2 z-[8] rounded-full px-4 py-1.5 font-display text-sm font-semibold text-[var(--love-ink)]"
                  style={{ backgroundColor: `${combo.color}26` }}
                  initial={{ opacity: 0, y: -10, scale: 0.8, x: "-50%" }}
                  animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                  exit={{ opacity: 0, y: -8, scale: 0.9, x: "-50%" }}
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                >
                  ×{combo.n} {combo.word}
                </motion.div>
              )}
            </AnimatePresence>

            {/* panel "hampir" pas waktu habis tapi belum target */}
            <AnimatePresence>
              {status === "over" && (
                <motion.div
                  key="over"
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
                  style={{ backgroundColor: `${ARENA_BG}f2` }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 13 }}
                  >
                    <HeartIcon style={{ width: 46, height: 46, color: G.color }} />
                  </motion.div>
                  <motion.h3
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="mt-4 font-display text-2xl font-semibold text-[var(--love-ink)]"
                  >
                    {G.timeUpTitle}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.28 }}
                    className="mt-2 max-w-xs text-[14px] text-[var(--love-ink-soft)]"
                  >
                    {G.timeUpSubtitle}
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.36 }}
                    className="mt-3 text-[13px] font-semibold tabular-nums text-[var(--love-ink)]/80"
                  >
                    skor kamu: {score} / {G.target}
                  </motion.p>
                  <motion.button
                    type="button"
                    onClick={retry}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className="mt-6 min-h-[48px] rounded-full px-9 py-3 text-[15px] font-semibold text-[#FBF2E4] transition-colors"
                    style={{ backgroundColor: G.color }}
                  >
                    {G.retryLabel}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
