"use client";

import { useState } from "react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Mail } from "lucide-react";
import { motion } from "framer-motion";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ReplyRow {
  id: string;
  kind: string;
  body: string;
  createdAt: string;
}

/**
 * Ikon amplop di pojok. Buat aku (pembuat halaman) mantau balasan yang
 * masuk dari kamu. Kamu juga boleh intip, isinya cuma balasan kamu.
 */
export function EnvelopeModal({ onDark = false }: { onDark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState<ReplyRow[] | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/replies");
      const data = (await res.json()) as { replies?: ReplyRow[] };
      setReplies(data.replies ?? []);
    } catch {
      setReplies([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) void load();
      }}
    >
      <DialogTrigger asChild>
        <motion.button
          type="button"
          aria-label="lihat balasan yang masuk"
          title="lihat balasan yang masuk"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          whileTap={{ scale: 0.9 }}
          className={`fixed bottom-4 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full transition-colors md:bottom-6 md:right-6 ${
            onDark
              ? "bg-[#FBF2E4] text-[var(--love-accent)] hover:bg-[#F3E5CB]"
              : "bg-[var(--love-accent)] text-[#FBF2E4] hover:bg-[var(--love-accent-deep)]"
          }`}
          style={{ marginBottom: "max(0px, env(safe-area-inset-bottom))" }}
        >
          <Mail size={18} aria-hidden="true" />
        </motion.button>
      </DialogTrigger>

      <DialogContent
        aria-describedby={undefined}
        className="max-w-md gap-0 rounded-3xl border-none bg-[var(--love-bg)] p-6 text-[var(--love-ink)]"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-semibold">
            balasan yang masuk
          </DialogTitle>
          <p className="text-xs text-[var(--love-ink-soft)]">
            ini tempat rahasia aku buat nampung balasan kamu.
          </p>
        </DialogHeader>

        <ScrollArea className="mt-4 max-h-80 pr-3">
          {loading && (
            <p className="py-8 text-center text-sm text-[var(--love-ink-soft)]">
              ngambil balasannya...
            </p>
          )}
          {!loading && replies !== null && replies.length === 0 && (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="flex items-center gap-1.5 py-1" aria-hidden="true">
                {["#E93D82", "#FFC53D", "#12A594"].map((c, i) => (
                  <span
                    key={c}
                    className="block rounded-full"
                    style={{ backgroundColor: c, width: i === 1 ? 14 : 10, height: i === 1 ? 14 : 10, opacity: 0.55 }}
                  />
                ))}
              </span>
              <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-[var(--love-ink-soft)]">
                belum ada balasan masuk. sabar aja ya.
              </p>
            </div>
          )}
          {!loading && replies !== null && replies.length > 0 && (
            <ul className="space-y-4">
              {replies.map((r) => (
                <li key={r.id} className="border-b border-[var(--love-ink)]/8 pb-4 last:border-none">
                  <p className="text-[15px] leading-relaxed">{r.body}</p>
                  <p className="mt-1.5 flex items-center gap-2 text-[11px] text-[var(--love-ink-soft)]">
                    <span className="inline-flex items-center gap-1 text-[var(--love-accent)]">
                      <span className="inline-block h-[7px] w-[7px] rounded-full bg-[var(--love-accent)]" aria-hidden="true" />
                      {r.kind === "chip" ? "jawaban cepet" : "tulisannya sendiri"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={r.createdAt}>
                      {format(new Date(r.createdAt), "d MMM yyyy · HH:mm", { locale: localeId })}
                    </time>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
