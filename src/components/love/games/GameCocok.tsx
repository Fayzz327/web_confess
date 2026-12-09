"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { CONFIG } from "@/config/love";
import { playFlip, playMatch, playMiss, playChime } from "@/lib/audio";
import { mixHex } from "@/lib/color";
import { GameIcon } from "../icons";
import { AmbientShapes } from "../AmbientShapes";

/* ==========================================================================
   GAME 2 — "HATI KEMBAR" (cocok-cocokan)
   12 kartu, 6 pasangan ikon warna-warni. Bolak-balik kartunya (klik/tap),
   temuin pasangan kembarnya. Tiap ketemu: kartu joget seneng + kata manis
   muncul. Kartu salah: getik dikit, balik lagi. Selesai semua → menang.
   ========================================================================== */

const G = CONFIG.games.cocok;
const PAIRS = G.pairs;

interface Card {
  key: number;
  pairId: number;
  icon: string;
  color: string;
  word: string;
}

interface MatchNote {
  id: number;
  word: string;
  pairWord: string;
  color: string;
}

/** acak deck — komponen cuma render client-side (setelah pilih game), aman */
function buildDeck(): Card[] {
  const cards: Card[] = PAIRS.flatMap((p, pairId) =>
    [0, 1].map((copy) => ({
      key: pairId * 2 + copy,
      pairId,
      icon: p.icon,
      color: p.color,
      word: p.word,
    }))
  );
  // shuffle Fisher-Yates
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.map((c, i) => ({ ...c, key: 100 + i }));
}

export function GameCocok({ onWin }: { onWin: (tint: string) => void }) {
  const [deck] = useState<Card[]>(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]); // indeks kartu yang lagi terbuka (max 2)
  const [matched, setMatched] = useState<number[]>([]); // indeks kartu yang udah kembar
  const [wrong, setWrong] = useState<number[]>([]); // pas yang salah — buat getik
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState<MatchNote | null>(null);
  const [comboN, setComboN] = useState(0);

  const lockRef = useRef(false);
  const comboNRef = useRef(0); // combo stabil di ref biar gak kedodoran pas cepet
  const timers = useRef<number[]>([]);
  const wonRef = useRef(false);
  const noteHide = useRef<number | null>(null);

  const matchedPairs = matched.length / 2;
  const totalPairs = PAIRS.length;

  /* warna dunia pas menang: krem disiram semua warna pasangan */
  const winTint = useMemo(
    () => PAIRS.reduce((acc, p) => mixHex(acc, p.color, 0.12), "#faf1e3"),
    []
  );

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const flip = (idx: number) => {
    if (lockRef.current || flipped.includes(idx) || matched.includes(idx)) return;
    if (flipped.length >= 2) return;

    playFlip();
    const next = [...flipped, idx];
    setFlipped(next);

    if (next.length < 2) return;

    // dua kartu kebuka — nilai pasangan
    setMoves((m) => m + 1);
    lockRef.current = true;
    const [a, b] = next;

    if (deck[a].pairId === deck[b].pairId) {
      // nyambung!
      later(() => {
        const nm = [...matched, a, b];
        setMatched(nm);
        setFlipped([]);
        lockRef.current = false;
        playMatch();
        setComboN((n) => n + 1);
        const words = G.matchWords;
        setNote({
          id: Date.now(),
          word: words[Math.min(words.length - 1, Math.max(0, comboNRef.current))],
          pairWord: deck[a].word,
          color: deck[a].color,
        });
        comboNRef.current = Math.min(comboNRef.current + 1, words.length - 1);
        if (noteHide.current) clearTimeout(noteHide.current);
        noteHide.current = window.setTimeout(() => setNote(null), 1400);

        if (nm.length === deck.length && !wonRef.current) {
          wonRef.current = true;
          later(() => {
            playChime();
            onWin(winTint);
          }, 850);
        }
      }, 420);
    } else {
      // gak nyambung — getik dulu, baru ditutup
      later(() => setWrong([a, b]), 240);
      later(() => {
        setFlipped([]);
        setWrong([]);
        lockRef.current = false;
        playMiss();
        comboNRef.current = 0;
        setComboN(0);
      }, 950);
    }
  };

  /* bersihin timer pas komponen cabut */
  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      if (noteHide.current) clearTimeout(noteHide.current);
    };
  }, []);

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AmbientShapes count={8} maxSize={36} colors={PAIRS.map((p) => p.color)} />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* header: nama game + progres */}
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--love-ink-soft)]">
            hati kembar
          </p>
          <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] font-semibold text-[var(--love-ink)]/80">
            <span className="tabular-nums">
              pasangan: {matchedPairs}/{totalPairs}
            </span>
            <span className="tabular-nums">
              {G.movesLabel}: {moves}
            </span>
            {comboN >= 2 && (
              <motion.span
                key={comboN}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-full px-2.5 py-0.5 text-[11px] text-[#FBF2E4]"
                style={{ backgroundColor: G.color }}
              >
                combo ×{comboN}
              </motion.span>
            )}
          </p>
        </div>

        {/* grid kartu */}
        <div className="mx-auto mt-4 grid w-full max-w-md flex-1 grid-cols-3 content-center gap-2.5 sm:max-w-lg sm:grid-cols-4 sm:gap-4">
          {deck.map((card, idx) => {
            const open = flipped.includes(idx) || matched.includes(idx);
            const isMatched = matched.includes(idx);
            const isWrong = wrong.includes(idx);
            return (
              <motion.button
                key={card.key}
                type="button"
                data-card={idx}
                data-open={open ? "1" : "0"}
                aria-label={open ? `kartu terbuka: ${card.word}` : "kartu tertutup"}
                onClick={() => flip(idx)}
                initial={{ opacity: 0, scale: 0.5, y: 24 }}
                animate={{
                  opacity: 1,
                  scale: isMatched ? 1.03 : 1,
                  y: 0,
                }}
                transition={{ delay: 0.04 * idx, type: "spring", stiffness: 260, damping: 18 }}
                whileHover={!open ? { y: -4, rotate: -1.5 } : undefined}
                whileTap={!open ? { scale: 0.92 } : undefined}
                className={`relative aspect-[3/3.5] w-full rounded-2xl outline-none ${isWrong ? "card-shake" : ""}`}
                style={{ perspective: 700 }}
              >
                <motion.div
                  className="relative h-full w-full"
                  style={{ transformStyle: "preserve-3d" }}
                  animate={{ rotateY: open ? 180 : 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* muka belakang (belum kebuka): krem + tanda tanya */}
                  <div
                    className="absolute inset-0 flex items-center justify-center rounded-2xl border-[3px] bg-[#FBF2E4]"
                    style={{ borderColor: "rgba(51,35,26,0.16)", backfaceVisibility: "hidden" }}
                  >
                    <span className="font-display text-2xl font-semibold text-[var(--love-ink)]/25">
                      ?
                    </span>
                  </div>

                  {/* muka depan (kebuka): warna pasangan solid */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div
                      className={`flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-2xl ${
                        isMatched ? "match-wiggle" : ""
                      }`}
                      style={{ backgroundColor: card.color }}
                    >
                      <GameIcon
                        name={card.icon}
                        style={{ width: "38%", height: "38%", color: "#FBF2E4" }}
                      />
                      {isMatched && (
                        <motion.span
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-full bg-[#FBF2E4]/25 px-2 py-0.5 text-[10px] font-semibold text-[#FBF2E4]"
                        >
                          {card.word}
                        </motion.span>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.button>
            );
          })}
        </div>

        {/* banner kata manis pas dapat pasangan */}
        <div className="relative mt-3 h-8 text-center">
          <AnimatePresence>
            {note && (
              <motion.p
                key={note.id}
                initial={{ opacity: 0, y: 8, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="font-display text-lg font-semibold"
                style={{ color: note.color }}
              >
                {note.word} <span className="text-[var(--love-ink)]/60">{note.pairWord}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
