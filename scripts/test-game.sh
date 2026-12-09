#!/usr/bin/env bash
# Uji end-to-end game "palet perasaan" via agent-browser
set -u
cd /home/z/my-project

echo "== reload & masuk gerbang =="
agent-browser reload >/dev/null
sleep 2
agent-browser find text "iya, aku senggang" click >/dev/null
sleep 1.5
agent-browser find text "gas, aku siap!" click >/dev/null
sleep 1

echo "== jalankan autoplay (fire-and-forget) =="
agent-browser eval "$(cat scripts/game-autoplay.js)" >/dev/null

echo "== poll hasil =="
for i in $(seq 1 38); do
  sleep 3
  out=$(agent-browser eval "window.__auto ? (window.__auto.result || ('running moves=' + window.__auto.moves)) : 'no-auto'" 2>/dev/null | tr -d '"')
  echo "  [${i}] $out"
  if [[ "$out" == WIN* ]] || [[ "$out" == TIMEOUT* ]]; then
    echo "HASIL: $out"
    exit 0
  fi
done
echo "HASIL: gagal-berhenti"
exit 1
