/**
 * ============================================================================
 *  SEMUA TEKS & PENGATURAN HALAMAN ADA DI FILE INI: EDIT SEBUTIR-BUTIR NYA
 * ============================================================================
 *  Ganti isi di bawah sesukamu, simpan, dan halaman otomatis ikut berubah.
 *  Kamu gak perlu menyentuh file lain sama sekali.
 *  Contoh: ganti crushName: "Kamu" jadi crushName: "Dinda".
 */

export const CONFIG = {
  // ---- NAMA (opsional) ----------------------------------------------------
  // Biarkan "Kamu" & "Aku" kalau mau tetap generik dan aman.
  crushName: "Kamu",
  myName: "Aku",

  // ---- LAYAR 1: PERTANYAAN "SENGGANG" --------------------------------------
  // gelembung chat di atas judul: diketik live, huruf per huruf.
  // baris pertama = sapaan pembuka, sisanya muncul kalau gelembungnya diketuk.
  gate: {
    bubbleLines: [
      "halo crush...",
      "kamu lagi apa?",
      "aku bikin sesuatu nih..",
      "ga panjang kokk..",
    ],
    bubbleHint: "ketuk pesannya buat iseng",
    title: "lagi senggang ga?",
    subtitle: "aku mau ngomong sesuatu.. teksnya ga panjang kokk, tapi tolong dibaca pelan-pelan sampai habis yaa.",
    yesLabel: "iya, aku senggang",
    noLabel: "hmm, belum",
    musicHint: "nanti ada musik tipis-tipis nyala sendiri. kalo ganggu, matiin aja di pojok kanan atas yaa.",
  },

  // ---- LAYAR 2: KALAU GA SENGGANG ------------------------------------------
  bye: {
    title: "yaudah kalo gitu,",
    titleAccent: "nanti balik lagi pas udah senggang yaa.",
    subtitle: "aku nunggu di sini aja, gak akan ke mana-mana kok.",
    backLabel: "oke, aku balik lagi nanti",
  },

  // ---- LAYAR 3: HUB MINI GAME (PILIH GAME DULU) -----------------------------
  game: {
    eyebrow: "sebelum ke intinya..",
    title: "mau main game dulu?",
    subtitle: "aku bikin tiga mini game, buat cairin suasana aja sihh biar ga canggung sebelum kamu baca yang beneran. pilih dulu game yang kamu suka, atau cobain semuanya juga boleh kok.",
    pickHint: "bebas, gak ada yang salah pilih.",
    changeLabel: "ganti game",
    doneTitle: "kamu menang!",
    doneSubtitle: "game nya kecil, tapi semoga kamu suka yaa. sekarang, giliran aku yang ngomong beneran.",
    doneButton: "buka isi hati",
    doneOtherLabel: "coba game lain dulu",
    skipLabel: "gak jadi main? lanjut langsung ke isi hatinya aja",
  },

  // ---- LAYAR 3A/B/C: TIGA MINI GAME ----------------------------------------
  games: {
    // == GAME 1: "PALET PERASAAN" (tangkep hati jatuh) ========================
    palet: {
      name: "palet perasaan",
      tagline: "tangkep hati yang jatuh, ada enam warna perasaan.",
      color: "#E5484D",
      hint: "geser layar / gerakin mouse, atau pakai panah kiri-kanan.",
      // berapa hati tiap warna yang harus ditangkep
      targetPerColor: 3,
      // peluang muncul hati abu-abu "ragu" (0-1)
      raguChance: 0.16,
      // 6 warna perasaan: bebas diganti kata/warnanya (warna hex).
      feelings: [
        { word: "kangen", color: "#E93D82" },
        { word: "sayang", color: "#E5484D" },
        { word: "kagum", color: "#8E4EC6" },
        { word: "nyaman", color: "#12A594" },
        { word: "ceria", color: "#FFC53D" },
        { word: "semangat", color: "#F76B15" },
      ],
      // kata-kata combo (makin panjang combo, makin hyping)
      comboWords: ["mantap!", "cihuyy!", "anjayy!", "gila, jago bgt!"],
      // pesan pas hati "ragu" keburu ketangkep
      raguCaught: "yahh, kurang satu..",
      raguColor: "#a8a29e",
    },

    // == GAME 2: "HATI KEMBAR" (cocok-cocokan kartu) ==========================
    cocok: {
      name: "hati kembar",
      tagline: "bolak-balik kartunya, temuin pasangan kembar hati.",
      color: "#8E4EC6",
      movesLabel: "bolak-balik",
      matchWords: ["nyambung!", "cocok!", "wah, jago!", "terus terus!"],
      missWord: "belum nyambung~",
      // 6 pasangan: tiap pasangan punya ikon, warna, & kata sendiri.
      // ikon yang tersedia: heart, star, spark, moon, sun, flower, bolt, cloud
      pairs: [
        { icon: "heart", color: "#E93D82", word: "kangen" },
        { icon: "star", color: "#FFC53D", word: "kagum" },
        { icon: "spark", color: "#E5484D", word: "semangat" },
        { icon: "moon", color: "#8E4EC6", word: "gelisah" },
        { icon: "sun", color: "#F76B15", word: "ceria" },
        { icon: "flower", color: "#12A594", word: "nyaman" },
      ],
    },

    // == GAME 3: "LEDAK-IN HATI" (tap secepat kilat) ==========================
    ledak: {
      name: "ledakin hati",
      tagline: "tap hati sebelum kabur. kamu cuma punya 30 detik.",
      color: "#12A594",
      // skor minimal buat menang (hati emas = +3, ragu = -2)
      target: 22,
      seconds: 30,
      goldenValue: 3,
      goldenChance: 0.12,
      raguChance: 0.15,
      raguPenalty: 2,
      comboWords: ["gas!", "anjay!", "woww!", "gila, cepet bgt!"],
      timeUpTitle: "waktu habis!",
      timeUpSubtitle: "hampir banget. sekali lagi pasti bisa.",
      retryLabel: "gas sekali lagi",
    },
  },

  // ---- LAYAR 4: CERITA (TIAP BAB = SATU LAYAR) -----------------------------
  // kind: "words" = paragraf | "list" = daftar | "confess" = momen besar
  chapters: [
    {
      kind: "words",
      eyebrow: "bab satu",
      title: "hai crush.",
      body:
        "sebenernya dari lama aku mau ngomongin ini. cuma tiap kali mulai nulis, kehapus lagi. takutnya kamu mikir aku lebay. jadi aku bikin halaman ini aja, biar keliatan kalau aku serius.",
    },
    {
      kind: "list",
      eyebrow: "bab dua",
      title: "kamu tau ga hal-hal kecil yang bikin aku senyum sendiri?",
      items: [
        "cara kamu ketawa, yg selalu bikin orang lain ikutan senyum.",
        "telfonan sama kamu yang alurnya random banget, tapi entah kenapa gak pernah bosenin.",
        "momen ketika mabar, walaupun gapernah jelas tapi selalu seru kalo ada kamu.",
      ],
      closing: "dan masih banyak lagi!.. tiga itu aja udah cukup bikin aku gugup nulis sisanya..",
    },
    {
      kind: "confess",
      eyebrow: "bab tiga",
      title: "crush, aku suka kamu.",
      body:
        "bukan suka sekedar suka, tapi suka yang bikin aku ngelirik hp tiap ada notifikasi, terus berharap yang ngirimin itu kamu'-'",
    },
    {
      kind: "words",
      eyebrow: "bab empat",
      title: "emm.. kamu gak perlu buru-buru kok jawabnya.",
      body:
        "kalau kamu lagi senyum baca ini, buat aku itu aja udah lebih dari cukup. pelan-pelan aja. halaman ini gak akan ke mana-mana, sama kayak perasaan aku kamu<3",
    },
  ],
  nextLabel: "lanjut",
  lastNextLabel: "buka bagian terakhir",

  // ---- LAYAR 5: FINALE --------------------------------------------------------
  finale: {
    title: "makasih ya, udah baca sampai sini..",
    replyTitle: "kalau kamu mau jawab...",
    replySubtitle: "gak wajib. tapi satu kliknya bikin hari aku berubah:",
    chips: [
      "aku juga",
      "aku senyum-senyum sendiri ini",
      "aku butuh waktu, tapi makasih ya",
      "makasih udah berani bilang",
    ],
    textareaPlaceholder: "atau tulis apa aja yang kamu mau bilang...",
    sendLabel: "kirim balasan",
    sendingLabel: "ngirim...",
    sentText: "balasan kamu udah nyampe ke aku.",
    sentSub: "aku bacanya pelan-pelan kok. beneran.",
    sentAgainLabel: "iseng, mau kirim lagi",
    sendError: "waduh, gagal kirim. coba lagi ya.",

    // mini interaksi "senyum-meter" (pengganti countdown yang lama):
    // kamu geser bulatannya, reaksi teksnya ganti sesuai level senyum.
    smile: {
      eyebrow: "satu hal kecil sebelum kamu jawab",
      question: "pas baca semua ini, senyum kamu sampe mana?",
      minLabel: "datar beneran",
      maxLabel: "senyum lebar",
      // teks reaksi per level: 0-19 / 20-39 / 40-59 / 60-79 / 80-100
      levels: [
        "masih datar tuh. yaudah, santai aja kok.",
        "dikit tuh. tapi udah mulai melengkung nih.",
        "itu senyum yang lagi kamu tahan-tahan kan? aku bisa lihat kok.",
        "nahh, makin lebar nih. aku suka itu.",
        "senyum yang itu. yang itu doang udah bikin hariku.",
      ],
    },
  },

  // ---- KAKI HALAMAN -----------------------------------------------------------
  footerText: "-hsn-.",

  // ---- JUDUL TAB BROWSER --------------------------------------------------------
  pageTitle: "buka ini pas senggang ya",
  pageDescription: "ada sesuatu yang mau aku bilang. pelan-pelan aja bacanya.",
};

/* Palet warna-warni flat (solid, tanpa gradasi). Dipakai di berbagai tempat:
   bentuk-bentuk ambient kecil, titik progres bab, confetti, dsb. */
export const RAINBOW = [
  "#E93D82", // pink
  "#E5484D", // merah
  "#FFC53D", // kuning
  "#F76B15", // oranye
  "#12A594", // teal
  "#8E4EC6", // ungu
  "#3E63DD", // biru
];

// Warna confetti: full warna biar pesta beneran
export const CONFETTI_COLORS = [...RAINBOW, "#FBF2E4"];
