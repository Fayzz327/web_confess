(() => {
  window.__auto = { result: null, moves: 0, ticks: 0 };
  const A = window.__auto;
  (async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const t0 = Date.now();
    while (Date.now() - t0 < 100000) {
      A.ticks += 1;
      if (document.body.innerText.includes("paletnya lengkap")) {
        A.result = "WIN " + ((Date.now() - t0) / 1000).toFixed(0) + "s";
        break;
      }
      const arena = document.querySelector('[data-testid="arena"]');
      if (!arena) {
        await sleep(300);
        continue;
      }
      const rect = arena.getBoundingClientRect();
      const hearts = Array.from(arena.querySelectorAll("[data-kind]"));
      const colored = [];
      const ragus = [];
      for (const el of hearts) {
        if (el.style.opacity === "0") continue; // lagi memut, abaikan
        const r = el.getBoundingClientRect();
        const rel = r.top - rect.top;
        const cx = r.left + r.width / 2 - rect.left;
        if (el.dataset.kind === "ragu") {
          ragus.push({ rel, cx });
        } else if (rel < rect.height - 72) {
          colored.push({ rel, cx });
        }
      }
      colored.sort((a, b) => b.rel - a.rel); // paling bawah duluan
      // hindari target yang ada hati ragu di deketnya
      let pick = null;
      for (const c of colored) {
        const danger = ragus.some(
          (g) => Math.abs(g.cx - c.cx) < 55 && Math.abs(g.rel - c.rel) < 80 && g.rel > rect.height - 170
        );
        if (!danger) {
          pick = c;
          break;
        }
      }
      if (!pick && colored.length) pick = colored[0];
      if (pick) {
        const x = Math.min(Math.max(pick.cx, 36), rect.width - 36);
        arena.dispatchEvent(
          new PointerEvent("pointermove", {
            clientX: rect.left + x,
            clientY: rect.bottom - 90,
            bubbles: true,
          })
        );
        A.moves += 1;
      }
      await sleep(50);
    }
    if (!A.result) A.result = "TIMEOUT";
  })();
  return "started";
})()
