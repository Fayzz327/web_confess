"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { CONFIG } from "@/config/love";
import { PhaseGate } from "@/components/love/PhaseGate";
import { PhaseBye } from "@/components/love/PhaseBye";
import { PhaseGame } from "@/components/love/PhaseGame";
import { PhaseStory } from "@/components/love/PhaseStory";
import { PhaseFinale } from "@/components/love/PhaseFinale";
import { MusicToggle } from "@/components/love/MusicToggle";
import { EnvelopeModal } from "@/components/love/EnvelopeModal";

type Phase = "gate" | "bye" | "game" | "story" | "finale";

const phaseExit = { opacity: 0, y: -22 };
const phaseExitTransition = { duration: 0.38, ease: "easeIn" as const };

export default function Home() {
  const [phase, setPhase] = useState<Phase>("gate");
  const isFinale = phase === "finale";

  return (
    <main
      className={`relative flex min-h-[100dvh] flex-col overflow-x-clip font-sans antialiased transition-colors duration-700 ${
        isFinale
          ? "bg-[var(--love-accent)] text-[#FBF2E4]"
          : "bg-[var(--love-bg)] text-[var(--love-ink)]"
      }`}
    >
      <a href="#isi" className="sr-only">
        lompat ke isi halaman
      </a>

      <MusicToggle onDark={isFinale} />

      <div id="isi" className="flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {phase === "gate" && (
            <motion.div key="gate" className="flex flex-1 flex-col" exit={phaseExit} transition={phaseExitTransition}>
              <PhaseGate onYes={() => setPhase("game")} onNo={() => setPhase("bye")} />
            </motion.div>
          )}
          {phase === "bye" && (
            <motion.div key="bye" className="flex flex-1 flex-col" exit={phaseExit} transition={phaseExitTransition}>
              <PhaseBye onBack={() => setPhase("gate")} />
            </motion.div>
          )}
          {phase === "game" && (
            <motion.div key="game" className="flex flex-1 flex-col" exit={phaseExit} transition={phaseExitTransition}>
              <PhaseGame onComplete={() => setPhase("story")} />
            </motion.div>
          )}
          {phase === "story" && (
            <motion.div key="story" className="flex flex-1 flex-col" exit={phaseExit} transition={phaseExitTransition}>
              <PhaseStory onComplete={() => setPhase("finale")} />
            </motion.div>
          )}
          {phase === "finale" && (
            <motion.div key="finale" className="flex flex-1 flex-col" exit={phaseExit} transition={phaseExitTransition}>
              <PhaseFinale />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* kaki halaman — nempel bawah, ikut warna fase */}
      {!isFinale && (
        <footer className="mt-auto px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 text-center text-[11px] tracking-wide text-[var(--love-ink-soft)]/80">
          {CONFIG.footerText}
        </footer>
      )}

      {/* kotak balasan — muncul setelah lewat gerbang */}
      {(phase === "game" || phase === "story" || phase === "finale") && (
        <EnvelopeModal onDark={isFinale} />
      )}
    </main>
  );
}
