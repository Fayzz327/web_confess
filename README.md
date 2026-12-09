# Website Confess Interactive (Lagi Senggang?)

Source code lengkap website interaktif buat confess ke crush kamu.
Semua teks, nama, dan isi chapter bisa kamu edit di SATU file saja:
`src/config/love.ts`

Fitur balasan sudah pakai database cloud Supabase, jadi balasan dari crush
tersimpan permanen, baik di laptop maupun di link Vercel.

## Langkah 1: Jalanin di laptop (pakai VS Code)

1. Install Node.js dulu (versi 18 atau lebih baru) dari https://nodejs.org
2. Extract file ZIP ini, buka foldernya dari VS Code (File > Open Folder)
3. Buka terminal VS Code (menu Terminal > New Terminal, atau Ctrl + `)

## Langkah 2: Setup Supabase (sekali saja, 5 menit, gratis)

Ini database cloud tempat balasan crush disimpan.

1. Buka https://supabase.com > klik "Start your project" > daftar (bisa pakai Google/GitHub)
2. Klik "New project":
   - Name: bebas (mis. `confess`)
   - Database Password: PAKAI HURUF DAN ANGKA SAJA (hindari simbol biar gak ribet), dan CATAT passwordnya
   - Region: pilih Singapore (paling deket Indonesia)
   - Klik "Create new project" dan tunggu ~2 menit
3. Setelah project jadi, klik tombol **Connect** di bagian atas dashboard
4. Akan muncul pilihan: Framework, Server, Direct Connection string, ORM, MCP.
   Pilih tab **Direct Connection string**, lalu pilih **Session pooler**
5. Copy URI-nya. Bentuknya kayak gini:
   ```
   postgresql://postgres.abcdefg:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```
6. Ganti `[YOUR-PASSWORD]` dengan password database yang tadi kamu catat
7. Buka file `.env` di folder project (atau salin `.env.example` menjadi `.env` kalau belum ada), lalu ganti barisnya jadi:
   ```
   DATABASE_URL=postgresql://postgres.abcdefg:PasswordKamu123@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```
   (pakai string punyamu, jangan contoh di atas)
8. Di terminal VS Code, jalankan:
   ```bash
   npm install
   npx prisma db push
   ```
   Ini bikin tabel "reply" di Supabase (butuh internet).
9. Jalankan:
   ```bash
   npm run dev
   ```
10. Buka http://localhost:3000, coba jalan sampai bagian akhir dan kirim
    balasan tes. Cek di Supabase: dashboard > Table Editor > tabel `reply`
    harusnya isinya muncul. Beres!

## Ganti teks & nama

Buka `src/config/love.ts`, ganti:
- `crushName` : nama crush kamu
- `myName` : nama kamu
- `gate.bubbleLines` : pesan-pesan di gelembung chat yang diketik live di awal halaman (baris pertama = sapaan, sisanya muncul kalau gelembungnya diketuk) — ganti kata `"crush"` (mis. `"halo crush..."`) dengan nama crush kamu
- `gate` / `bye` / `game` : teks tiap layar
- `chapters` : isi cerita per chapter — ganti kata `"crush"` (mis. `"hai crush."`, `"crush, aku suka kamu."`) dengan nama crush kamu
- `finale` : teks penutup + balasan cepet + "senyum-meter" (teks reaksinya di `finale.smile.levels`)
- `footerText` : tulisan kecil di kaki halaman

Balasan yang masuk bisa dilihat dari ikon amplop di pojok kanan bawah halaman,
atau langsung dari Supabase dashboard > Table Editor > tabel `reply`.

## Langkah 3: Share ke crush kamu

### Cara permanen: Vercel (laptop boleh mati, link tetap hidup)

1. Di terminal VS Code (masih di folder project):
   ```bash
   npm install -g vercel
   vercel login
   ```
   Login pakai email, ini cuma bikin akun, bukan push GitHub.
2. ```bash
   vercel link
   ```
   (ditanya nama project, enter aja pakai default)
3. Simpan database-nya ke Vercel:
   ```bash
   vercel env add DATABASE_URL production
   ```
   (paste connection string Supabase yang sama kayak di `.env`, lalu enter)
4. Deploy:
   ```bash
   vercel --prod
   ```
5. Dapat link permanen kayak `website-confess.vercel.app` → kirim ke crush!
6. Tes: buka link-nya, jalan sampai akhir, kirim balasan, cek Supabase
   Table Editor: datanya harus masuk.

### Cara cepat: link sementara dari laptop (tunnel)

Cocok kalau mau kirim link sekarang juga. Laptop harus tetap nyala selama
linknya dipakai. Balasannya tetap tersimpan di Supabase.

1. Jalanin `npm run dev` (biarkan jalan)
2. Terminal baru di VS Code (klik ikon `+` di panel terminal)
3. Install cloudflared (sekali saja, gratis, tanpa akun):
   - Windows: `winget install --id Cloudflare.cloudflared`
     (kalau winget gak ada: download cloudflared-windows-amd64.exe dari
     https://github.com/cloudflare/cloudflared/releases/latest)
   - macOS: `brew install cloudflared`
4. Jalankan:
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```
5. Muncul link `https://nama-aneh.trycloudflare.com` → itu yang dikirim ke crush
6. Link berubah tiap restart tunnel, kirim yang paling baru

## PENTING soal akun Supabase gratis

Project Supabase gratis otomatis "tidur" (paused) kalau lebih dari ±1 minggu
gak ada aktivitas. Sebelum kamu kirim link ke crush:

1. Buka https://supabase.com/dashboard sebentar
2. Kalau project-nya ada tulisan paused/restored, klik "Restore project"
   (data gak hilang, cuma perlu ~1 menit buat nyala lagi)

Kalau lupa dan pas crush buka webnya balasan gagal, restore dulu lalu minta
dia coba lagi ya.

## Struktur penting

```
src/
  config/love.ts        <-- EDIT TEKS DI SINI (nama crush, nama kamu, isi chapter, dll)
  app/page.tsx          <-- alur halaman (gate -> bye -> game -> story -> finale)
  app/api/replies/      <-- API nyimpen balasan crush
  components/love/      <-- semua komponen visual & animasi
  lib/audio.ts          <-- musik & sound effect
prisma/schema.prisma    <-- struktur database balasan (PostgreSQL/Supabase)
.env                    <-- connection string Supabase (JANGAN dibagikan ke siapa pun)
```

Selamat confess!
