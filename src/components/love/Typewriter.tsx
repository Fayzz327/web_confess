"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Efek ketikan huruf-per-huruf dengan kursor berkedip.
 * Nambah jeda pas ketemu tanda baca biar kerasa "manusia banget".
 */
export function Typewriter({
  text,
  speed = 24,
  onDone,
  className,
}: {
  text: string;
  speed?: number;
  onDone?: () => void;
  className?: string;
}) {
  const [count, setCount] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      i += 1;
      setCount(i);
      if (i >= text.length) {
        if (!doneRef.current) {
          doneRef.current = true;
          onDone?.();
        }
        return;
      }
      const next = text[i] ?? "";
      const pause = ",.!?…".includes(next) ? speed + 260 : speed;
      timer = setTimeout(tick, pause);
    };

    timer = setTimeout(tick, speed);
    return () => clearTimeout(timer);
  }, [text, speed]);

  const done = count >= text.length;

  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      {!done && (
        <motion.span
          aria-hidden="true"
          className="ml-[2px] inline-block w-[2px] self-stretch bg-current align-middle"
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.65, repeat: Infinity, ease: "linear" }}
        >
          &nbsp;
        </motion.span>
      )}
    </p>
  );
}
