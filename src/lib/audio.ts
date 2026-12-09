/**
 * Mesin audio ringan berbasis Web Audio API.
 * Lagu latar di-generate langsung (tanpa file mp3): nuansa kotak musik,
 * progresi akor C - G/B - Am - F dengan melodi kecil nanjing plus gema
 * lembut. SFX kecil: pop (tangkap hati), chime (finale), sad (layar ga
 * senggang), flip/match/miss (game kartu).
 */

let ctx: AudioContext | null = null;
let musicBus: GainNode | null = null;
let melodyBus: GainNode | null = null;
let loopTimer: ReturnType<typeof setInterval> | null = null;
let chordIndex = 0;
let running = false;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor: typeof AudioContext =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();

      musicBus = ctx.createGain();
      musicBus.gain.value = 0;
      musicBus.connect(ctx.destination);

      // bus melodi + gema: bikin nada kotak musik kesannya "di ruangan"
      melodyBus = ctx.createGain();
      melodyBus.gain.value = 1;
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.34;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.3;
      const wet = ctx.createGain();
      wet.gain.value = 0.32;
      melodyBus.connect(musicBus); // jalur kering
      melodyBus.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay); // umpan balik gema
      delay.connect(wet);
      wet.connect(musicBus); // jalur basah
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// == LAGU: "kotak musik". progresi C - G/B - Am - F ( mayor hangat ) ==
const CHORDS: number[][] = [
  [60, 64, 67], // C   : C4 E4 G4
  [55, 59, 62], // G/B : B3 D4 G4
  [57, 60, 64], // Am  : A3 C4 E4
  [53, 57, 60], // F   : F3 A3 C4
];
const BASS = [36, 43, 45, 41]; // C2 G2 A2 F2

// melodi kotak musik: 6 nada tiap akor, register tinggi biar manis
const MELODY: number[][] = [
  [76, 79, 81, 79, 76, 74], // di atas C   : E5 G5 A5 G5 E5 D5
  [74, 71, 69, 71, 74, 79], // di atas G/B : D5 B4 A4 B4 D5 G5
  [76, 81, 79, 76, 74, 72], // di atas Am  : E5 A5 G5 E5 D5 C5
  [72, 74, 76, 74, 72, 69], // di atas F   : C5 D5 E5 D5 C5 A4
];
const CHORD_SEC = 3.6;

/** nada kotak musik: sine lembut + kilau oktaf, lewat bus gema */
function bell(midi: number, when: number, vol: number) {
  if (!ctx || !melodyBus) return;
  const f = midiToFreq(midi);

  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = f;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 1.3);
  o.connect(g);
  g.connect(melodyBus);
  o.start(when);
  o.stop(when + 1.4);

  // kilau oktaf di atasnya, pelan
  const o2 = ctx.createOscillator();
  o2.type = "sine";
  o2.frequency.value = f * 2;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.0001, when);
  g2.gain.linearRampToValueAtTime(vol * 0.18, when + 0.008);
  g2.gain.exponentialRampToValueAtTime(0.0001, when + 0.6);
  o2.connect(g2);
  g2.connect(melodyBus);
  o2.start(when);
  o2.stop(when + 0.7);
}

/** akor lembut: pad sine pelan, nyala sampai akor berikutnya */
function pad(midi: number, when: number, dur: number) {
  if (!ctx || !musicBus) return;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = midiToFreq(midi);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.035, when + 0.9);
  g.gain.setValueAtTime(0.035, when + dur - 0.9);
  g.gain.linearRampToValueAtTime(0.0001, when + dur);
  o.connect(g);
  g.connect(musicBus);
  o.start(when);
  o.stop(when + dur + 0.1);
}

function scheduleChord() {
  const c = ctx;
  if (!c || !musicBus) return;
  const t0 = c.currentTime + 0.06;
  const i = chordIndex % CHORDS.length;
  chordIndex += 1;
  const chord = CHORDS[i];
  const bass = BASS[i];
  const mel = MELODY[i];

  // bass lembut di awal akor
  const bo = c.createOscillator();
  bo.type = "sine";
  bo.frequency.value = midiToFreq(bass);
  const bg = c.createGain();
  bg.gain.setValueAtTime(0.0001, t0);
  bg.gain.linearRampToValueAtTime(0.11, t0 + 0.06);
  bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);
  bo.connect(bg);
  bg.connect(musicBus);
  bo.start(t0);
  bo.stop(t0 + 3.3);

  // pad akor: nyala pelan, tiada yang nyerocos
  chord.forEach((m) => pad(m, t0, CHORD_SEC));

  // melodi kotak musik: dikasih jeda dikit biar kerasa manusiwi
  mel.forEach((m, k) => {
    const when = t0 + 0.18 + k * 0.5 + Math.random() * 0.03;
    bell(m, when, 0.07);
  });
}

export function startMusic() {
  const c = ac();
  if (!c || !musicBus) return;
  if (running) return;
  running = true;
  chordIndex = 0;
  const t = c.currentTime;
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(0.0001, t);
  musicBus.gain.linearRampToValueAtTime(0.5, t + 1.5); // fade-in lembut
  scheduleChord();
  loopTimer = setInterval(scheduleChord, CHORD_SEC * 1000);
}

export function stopMusic() {
  running = false;
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  const c = ctx;
  if (c && musicBus) {
    const t = c.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(musicBus.gain.value, t);
    musicBus.gain.linearRampToValueAtTime(0.0001, t + 0.8); // fade-out
  }
}

function blip(freqFrom: number, freqTo: number, dur: number, vol: number, type: OscillatorType = "sine") {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freqFrom, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, freqTo), t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.1);
}

/** SFX pas hati tertangkap. Boleh dikasih pitch spesifik
 *  (game palet perasaan pakai tangga pentatonik per warna). */
export function playPop(freq?: number) {
  const base = freq ?? 500 + Math.random() * 180;
  blip(base, base * 2, 0.09, 0.16);
}

/** SFX gemerincing kecil (game selesai / balasan terkirim) */
export function playChime() {
  const c = ac();
  if (!c) return;
  [88, 91, 95].forEach((m, i) => {
    const t = c.currentTime + i * 0.09;
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = midiToFreq(m);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + 0.6);
  });
}

/** SFX pas layar "ga senggang": dua nada turut turun, pelan */
export function playSad() {
  blip(392, 392, 0.25, 0.07, "triangle");
  const c = ac();
  if (!c) return;
  const t = c.currentTime + 0.28;
  const o = c.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(330, t);
  o.frequency.exponentialRampToValueAtTime(262, t + 0.3);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.07, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + 0.5);
}

/** SFX pas ngeflip kartu: tik pelan */
export function playFlip() {
  blip(340, 210, 0.07, 0.08, "triangle");
}

/** SFX pas kartu kembar ketemu: dua nada naik gembira */
export function playMatch() {
  const c = ac();
  if (!c) return;
  [76, 83].forEach((m, i) => {
    const t = c.currentTime + i * 0.08;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = midiToFreq(m);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + 0.36);
  });
}

/** SFX pas kartu gak nyambung: blip turun kecil, gak nyakitin */
export function playMiss() {
  blip(280, 190, 0.16, 0.05, "sine");
}
