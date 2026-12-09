"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";

import { CONFIG } from "@/config/love";
import { playPop, playSad } from "@/lib/audio";
import { mixHex, textOn } from "@/lib/color";
import { AmbientShapes } from "../AmbientShapes";
import { HeartIcon } from "../HeartIcon";

/* ==========================================================================
   GAME 1 — "PALET PERASAAN"
   Gerakin keranjang (geser layar / mouse / panah), tangkep hati 6 warna
   perasaan buat ngisi palet. Hati abu-abu "ragu" mending dihindari —
   kalau ketangkep, satu warna berkurang. Tiap warna lengkap, dunia ikut
   rona warnanya. Game loop rAF + update DOM imperatif biar 60fps mulus.
   ========================================================================== */

const G = CONFIG.games.palet;
const FEELINGS = G.feelings;
const TARGET = G.targetPerColor;
const RAGU_CHANCE = G.raguChance;
const RAGU_COLOR = G.raguColor;
const AMBIENT_COLORS = FEELINGS.map((f) => f.color);
const BASE_BG = "#faf1e3";

// tangga pentatonik C — tiap warna punya nada sendiri pas ketangkep
const POP_FREQ = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

interface FallingHeart {
  id: number;
  kind: number; // -1 = ragu, 0..5 = indeks perasaan
  size: number;
  baseX: number;
  amp: number;
  freq: number;
  p0: number;
  vy: number;
  born: number;
  caught: boolean;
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

/* ---------- keranjang tangkepan (SVG flat) ---------- */

function BasketSVG() {
  return (
    <svg viewBox="0 0 120 84" className="h-full w-full" aria-hidden="true" focusable="false">
      <path
        d="M8 17 C11 46 25 66 60 75 C95 66 109 46 112 17 Z"
        fill="#FBF2E4"
        stroke="#33231a"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M30 24 C36 42 45 54 60 58 C75 54 84 42 90 24" fill="none" stroke="#33231a" strokeWidth="2.5" opacity=".3" />
      <path d="M15 34 C39 43 81 43 105 34" fill="none" stroke="#33231a" strokeWidth="2.5" opacity=".3" />
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        transform="translate(51.5,33.5) scale(0.72)"
        fill="#C0492B"
      />
      <ellipse cx="60" cy="17" rx="52" ry="11" fill="#FBF2E4" stroke="#33231a" strokeWidth="5" />
    </svg>
  );
}

const popVariants: Variants = {
  hidden: { y: 10, opacity: 0, scale: 0.5 },
  show: { y: 0, opacity: 1, scale: 1 },
};

export function GamePalet({ onWin }: { onWin: (tint: string) => void }) {
  const [hearts, setHearts] = useState<FallingHeart[]>([]);
  const [counts, setCounts] = useState<number[]>(() => FEELINGS.map(() => 0));
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [notes, setNotes] = useState<FloatNote[]>([]);
  const [combo, setCombo] = useState<ComboView | null>(null);
  const [bg, setBg] = useState(BASE_BG);

  const arenaRef = useRef<HTMLDivElement>(null);
  const shakeRef = useRef<HTMLDivElement>(null);
  const basketRef = useRef<HTMLDivElement>(null);
  const basketInnerRef = useRef<HTMLDivElement>(null);

  const heartsRef = useRef<FallingHeart[]>([]);
  const nodeRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const countsRef = useRef<number[]>(FEELINGS.map(() => 0));
  const bgRef = useRef(BASE_BG);
  const pointerRef = useRef<number | null>(null);
  const keysRef = useRef({ left: false, right: false });
  const basketState = useRef({ x: -1, px: -1, rot: 0 });
  const comboState = useRef({ n: 0, at: -99 });
  const nextId = useRef(0);
  const nextSpawn = useRef(0.4);
  const playRef = useRef(false);
  const rafRef = useRef(0);
  const lastTs = useRef(0);
  const timers = useRef<number[]>([]);
  const comboHide = useRef<number | null>(null);
  const wonRef = useRef(false);

  /* ---------- input pointer: keranjang nutut ke jari/mouse ---------- */
  const onPointer = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    if (!arena || !playRef.current) return;
    const rect = arena.getBoundingClientRect();
    pointerRef.current = Math.min(Math.max(e.clientX - rect.left, 36), rect.width - 36);
  }, []);

  /* ---------- keyboard: panah kiri-kanan (biar aksesibel) ---------- */
  useEffect(() => {
    const setKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = down;
        e.preventDefault();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = down;
        e.preventDefault();
      }
    };
    const down = (e: KeyboardEvent) => setKey(e, true);
    const up = (e: KeyboardEvent) => setKey(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      keysRef.current.left = false;
      keysRef.current.right = false;
    };
  }, []);

  /* ---------- game loop ---------- */
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena || wonRef.current) return; // udah menang? jangan main lagi di instance ini

    playRef.current = true;
    const t0 = performance.now();
    lastTs.current = t0;
    basketState.current = { x: -1, px: -1, rot: 0 };
    nextSpawn.current = 0.4;

    const later = (fn: () => void, ms: number) => {
      timers.current.push(window.setTimeout(fn, ms));
    };

    const commit = () => setHearts(heartsRef.current.slice());

    const sparkBurst = (x: number, y: number, color: string, n: number) => {
      const items: Burst[] = Array.from({ length: n }, () => ({
        id: ++nextId.current,
        x,
        y,
        color: Math.random() < 0.22 ? "#FBF2E4" : color,
        dx: (Math.random() - 0.5) * 150,
        dy: -30 - Math.random() * 110,
        rot: (Math.random() - 0.5) * 260,
        size: 8 + Math.random() * 10,
      }));
      setBursts((prev) => [...prev.slice(-28), ...items]);
      const ids = new Set(items.map((it) => it.id));
      later(() => setBursts((prev) => prev.filter((b) => !ids.has(b.id))), 700);
    };

    const floatNote = (x: number, y: number, text: string, bg: string) => {
      const it: FloatNote = { id: ++nextId.current, x, y, text, bg, fg: textOn(bg) };
      setNotes((prev) => [...prev.slice(-8), it]);
      later(() => setNotes((prev) => prev.filter((n) => n.id !== it.id)), 1000);
    };

    const squishBasket = () => {
      const inner = basketInnerRef.current;
      if (!inner) return;
      inner.classList.remove("basket-squish");
      void inner.offsetWidth;
      inner.classList.add("basket-squish");
    };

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
      comboHide.current = window.setTimeout(() => setCombo(null), 1500);
    };

    const finish = () => {
      if (wonRef.current) return;
      wonRef.current = true;
      playRef.current = false;
      if (comboHide.current) {
        clearTimeout(comboHide.current);
        comboHide.current = null;
      }
      setCombo(null);
      heartsRef.current = [];
      commit();
      setNotes([]);
      setBursts([]);
      onWin(bgRef.current);
    };

    const removeHeart = (id: number, fade: boolean) => {
      if (fade) {
        const el = nodeRef.current.get(id);
        if (el) {
          el.style.transition = "transform .17s ease-out, opacity .17s ease-out";
          el.style.opacity = "0";
          el.style.transform = `${el.style.transform} scale(1.5)`;
        }
        later(() => {
          heartsRef.current = heartsRef.current.filter((h) => h.id !== id);
          commit();
        }, 180);
      } else {
        heartsRef.current = heartsRef.current.filter((h) => h.id !== id);
        commit();
      }
    };

    const spawn = (t: number, w: number) => {
      const isRagu = Math.random() < RAGU_CHANCE;
      let kind = -1;
      if (!isRagu) {
        // warna yang belum lengkap muncul lebih sering — biar gak ngehle
        const weights = FEELINGS.map((_, i) => (countsRef.current[i] >= TARGET ? 1 : 5));
        let r = Math.random() * weights.reduce((a, b) => a + b, 0);
        for (let i = 0; i < weights.length; i += 1) {
          r -= weights[i];
          if (r <= 0) {
            kind = i;
            break;
          }
        }
      }
      const size = 40 + Math.random() * 16;
      heartsRef.current.push({
        id: ++nextId.current,
        kind,
        size,
        baseX: 50 + Math.random() * Math.max(40, w - 100),
        amp: Math.random() * 38,
        freq: 0.6 + Math.random() * 1.1,
        p0: Math.random() * Math.PI * 2,
        vy: (130 + Math.min(170, t * 3)) * (0.85 + Math.random() * 0.3),
        born: t,
        caught: false,
      });
      commit();
    };

    const handleCatch = (h: FallingHeart, x: number, y: number, t: number) => {
      removeHeart(h.id, true);

      if (h.kind < 0) {
        // si ragu ketangkep — aduh
        playSad();
        shakeArena();
        sparkBurst(x, y, RAGU_COLOR, 5);
        const pool = countsRef.current
          .map((c, i) => ({ c, i }))
          .filter((o) => o.c > 0);
        if (pool.length > 0) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          const nc = countsRef.current.slice();
          nc[pick.i] -= 1;
          countsRef.current = nc;
          setCounts(nc);
          floatNote(x, y, G.raguCaught, RAGU_COLOR);
        } else {
          floatNote(x, y, "hampir!", RAGU_COLOR);
        }
        comboState.current.n = 0;
        setCombo(null);
        return;
      }

      const feel = FEELINGS[h.kind];
      playPop(POP_FREQ[h.kind]);
      const nav = navigator as Navigator & { vibrate?: (p: number) => void };
      nav.vibrate?.(12);
      sparkBurst(x, y, feel.color, 8);
      squishBasket();

      const prev = countsRef.current[h.kind];
      const nc = countsRef.current.slice();
      nc[h.kind] = prev + 1;
      countsRef.current = nc;
      setCounts(nc);
      floatNote(x, y, `+1 ${feel.word}!`, feel.color);

      // combo berantai kalau nangkep cepet-cepet
      const c = comboState.current;
      c.n = t - c.at < 2.4 ? c.n + 1 : 1;
      c.at = t;
      if (c.n >= 2) showCombo(c.n, feel.color);

      // warna baru aja lengkap → dunia ikut rona warnanya
      if (prev + 1 === TARGET && prev < TARGET) {
        bgRef.current = mixHex(bgRef.current, feel.color, 0.13);
        setBg(bgRef.current);
      }

      if (nc.every((v) => v >= TARGET)) finish();
    };

    const step = (ts: number) => {
      if (!playRef.current) return;
      const dt = Math.min(0.08, Math.max(0.001, (ts - lastTs.current) / 1000));
      lastTs.current = ts;
      const t = (ts - t0) / 1000;

      const w = arena.clientWidth;
      const hgt = arena.clientHeight;

      // --- keranjang: geser + miring + naik turun dikit ---
      const b = basketState.current;
      if (b.x < 0) {
        b.x = w / 2;
        b.px = w / 2;
      }
      if (keysRef.current.left) b.x -= 470 * dt;
      if (keysRef.current.right) b.x += 470 * dt;
      if (!keysRef.current.left && !keysRef.current.right && pointerRef.current != null) {
        b.x += (pointerRef.current - b.x) * Math.min(1, dt * 10);
      }
      b.x = Math.min(Math.max(b.x, 70), w - 70);
      const cy = hgt - 88 + Math.sin(t * 1.7) * 4;
      const vx = (b.x - b.px) / dt;
      b.px = b.x;
      const targetRot = Math.min(9, Math.max(-9, vx * 0.018));
      b.rot += (targetRot - b.rot) * Math.min(1, dt * 6);
      const basketEl = basketRef.current;
      if (basketEl) {
        basketEl.style.transform = `translate3d(${(b.x - 58).toFixed(1)}px, ${(cy - 17).toFixed(1)}px, 0) rotate(${b.rot.toFixed(2)}deg)`;
      }

      // --- spawn hati ---
      if (t >= nextSpawn.current && heartsRef.current.length < 10) {
        spawn(t, w);
        nextSpawn.current = t + Math.max(0.5, 0.95 - t * 0.007);
      }

      // --- update posisi hati + deteksi tangkepan ---
      let missedColored = false;
      for (const h of heartsRef.current) {
        if (h.caught) continue;
        const y = (t - h.born) * h.vy;
        const x = h.baseX + Math.sin(t * h.freq + h.p0) * h.amp;
        const wob = Math.sin(t * 2 + h.p0) * 10;
        const el = nodeRef.current.get(h.id);
        if (el) {
          el.style.transform = `translate3d(${(x - h.size / 2).toFixed(1)}px, ${(y - h.size / 2).toFixed(1)}px, 0) rotate(${wob.toFixed(1)}deg)`;
        }
        if (y > hgt + 90) {
          h.caught = true;
          removeHeart(h.id, false);
          if (h.kind >= 0) missedColored = true;
          continue;
        }
        const inBand = y > cy - 36 && y < cy + 26;
        // "ragu" harus beneran mendarat di keranjang — kena mengsot gak dihukum
        const radius = h.kind < 0 ? 42 + h.size * 0.15 : 58 + h.size * 0.25;
        if (inBand && Math.abs(x - b.x) < radius) {
          h.caught = true;
          handleCatch(h, x, y, t);
        }
      }
      if (missedColored) {
        comboState.current.n = 0;
        setCombo(null);
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      playRef.current = false;
      cancelAnimationFrame(rafRef.current);
      heartsRef.current = [];
      pointerRef.current = null;
    };
  }, [onWin]);

  /* ---------- bersihin timer sisa pas komponen beneran cabut ---------- */
  useEffect(() => {
    return () => {
      timers.current.forEach((id) => clearTimeout(id));
      timers.current = [];
      if (comboHide.current) clearTimeout(comboHide.current);
    };
  }, []);

  return (
    <div
      style={{ backgroundColor: bg }}
      className="relative flex flex-1 flex-col overflow-hidden transition-[background-color] duration-700"
    >
      {/* latar: bentuk-bentuk kecil warna-warni naik pelan */}
      <AmbientShapes count={10} maxSize={40} colors={AMBIENT_COLORS} />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* header ringkas: palet perasaan + legenda */}
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--love-ink-soft)]">
            palet perasaan
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {FEELINGS.map((f, i) => {
              const filled = counts[i] >= TARGET;
              return (
                <div
                  key={f.word}
                  className="flex items-center gap-1.5"
                  aria-label={`${f.word}: ${Math.min(counts[i], TARGET)} dari ${TARGET}`}
                >
                  <motion.span
                    key={filled ? "on" : "off"}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 15 }}
                    className="flex items-center justify-center"
                  >
                    <HeartIcon style={{ width: 15, height: 15, color: f.color }} />
                  </motion.span>
                  <span
                    className={`text-[12px] font-semibold tabular-nums ${
                      filled ? "text-[var(--love-ink)]" : "text-[var(--love-ink-soft)]"
                    }`}
                  >
                    {filled ? f.word : `${Math.min(counts[i], TARGET)}/${TARGET}`}
                  </span>
                </div>
              );
            })}
          </div>
          {/* legenda mini: tangkep yang warna, hindarin yang abu-abu */}
          <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[var(--love-ink-soft)]/80">
            <span className="inline-flex items-center gap-1">
              <HeartIcon style={{ width: 11, height: 11, color: FEELINGS[0].color }} />
              tangkep ini
            </span>
            <span className="inline-flex items-center gap-1">
              <HeartIcon style={{ width: 11, height: 11, color: RAGU_COLOR }} />
              hindarin ini
            </span>
            <span>{G.hint}</span>
          </p>
        </div>

        {/* arena */}
        <div
          ref={arenaRef}
          data-testid="arena"
          role="application"
          aria-label="arena game: gerakin keranjang buat nangkep hati warna-warni"
          className="relative mt-2 flex-1 touch-none overflow-hidden"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
        >
          <div ref={shakeRef} className="absolute inset-0">
            {/* hati yang jatuh */}
            {hearts.map((h) => (
              <div
                key={h.id}
                ref={(el) => {
                  if (el) nodeRef.current.set(h.id, el);
                  else nodeRef.current.delete(h.id);
                }}
                data-heart-id={h.id}
                data-kind={h.kind < 0 ? "ragu" : String(h.kind)}
                className="pointer-events-none absolute left-0 top-0 will-change-transform"
                style={{ width: h.size, height: h.size }}
              >
                {h.kind < 0 ? (
                  <span className="relative flex h-full w-full items-center justify-center">
                    <HeartIcon className="h-full w-full" style={{ color: RAGU_COLOR }} />
                    <span className="absolute font-display text-[13px] font-bold text-[#FBF2E4]">?</span>
                  </span>
                ) : (
                  <HeartIcon className="h-full w-full" style={{ color: FEELINGS[h.kind].color }} />
                )}
              </div>
            ))}

            {/* percikan hati kecil pas ketangkep */}
            {bursts.map((p) => (
              <motion.span
                key={p.id}
                className="pointer-events-none absolute z-[6]"
                style={{ left: p.x, top: p.y, color: p.color }}
                initial={{ opacity: 1, scale: 0.5, x: 0, y: 0, rotate: 0 }}
                animate={{ opacity: 0, scale: 1, x: p.dx, y: p.dy, rotate: p.rot }}
                transition={{ duration: 0.55 + p.size / 60, ease: "easeOut" }}
              >
                <HeartIcon style={{ width: p.size, height: p.size }} />
              </motion.span>
            ))}

            {/* catatan kecil: +1 kata perasaan */}
            {notes.map((n) => (
              <motion.span
                key={n.id}
                className="pointer-events-none absolute z-[7] whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold"
                style={{ left: n.x, top: n.y - 16, backgroundColor: n.bg, color: n.fg }}
                initial={{ opacity: 0, y: 0, scale: 0.7, x: "-50%" }}
                animate={{ opacity: [0, 1, 1, 0], y: -54, scale: 1, x: "-50%" }}
                transition={{ duration: 0.95, ease: "easeOut", times: [0, 0.12, 0.8, 1] }}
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

            {/* keranjang */}
            <div
              ref={basketRef}
              className="pointer-events-none absolute left-0 top-0 z-[5] h-[84px] w-[116px] will-change-transform"
            >
              <div ref={basketInnerRef} className="h-full w-full">
                <BasketSVG />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
