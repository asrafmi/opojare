# Opo Jare Liyane?

SaaS analisis chat WhatsApp untuk pasar Indonesia. Produk dan keputusan ada di [docs/PRD.md](docs/PRD.md), aturan isi laporan di [docs/panduan-laporan.md](docs/panduan-laporan.md), konvensi kode di [docs/CODING_CONVENTIONS.md](docs/CODING_CONVENTIONS.md).

Status: **Fase 0 (prototype)**. Tanpa pembayaran, tanpa email, tanpa akun.

## Stack

Next.js 16 (App Router, route handler), Supabase Postgres, Anthropic API. Tanpa Redis/BullMQ: laporan dibuat di proses Node lewat `after()`, statusnya disimpan di tabel dan di-polling klien.

## Menjalankan

```bash
pnpm install
cp .env.example .env.local   # isi ANTHROPIC_API_KEY, SUPABASE_*; ALLOW_FAKE_UNLOCK=true untuk tombol buka tanpa bayar
pnpm db:push                 # terapkan migrasi ke Supabase
pnpm dev                     # atau: pnpm build && pnpm start
```

Pekerjaan latar butuh proses Node yang hidup lama (`next start`, Docker, VPS). Jangan deploy ke platform serverless yang mematikan proses setelah response.

## Alur yang sudah jalan

1. Wizard: jenis chat (18+ untuk romantis), unggah zip atau txt, cek peserta dan gabung profil, rapikan nama dan "ini saya", bahasa.
2. Parsing zip dan penyamaran nomor HP di browser (Web Worker).
3. Chat Wrapped 7 layar, dihitung di browser, gratis.
4. Pipeline laporan Mas Topik dan Mbak Gendis: catatan per periode (model murah), kerangka, tulis tiap bagian (model tulis), lalu validasi angka dan kutipan.
5. Halaman laporan dengan bagian terkunci. Teks asli bagian terkunci tidak pernah dikirim ke browser; yang tampil teks pengisi buatan server.
6. Hapus laporan kapan saja, retensi otomatis lewat `pg_cron`.

## Pengujian

| Perintah | Isi | Biaya |
|---|---|---|
| `pnpm test` | Unit test logika murni (parser, penyamaran, statistik, validator, filler) | gratis |
| `pnpm eval [office-group\|couple]` | Pipeline dengan Anthropic sungguhan, tanpa DB. Hasil di `eval-output/` | token |
| `pnpm e2e` | Server berjalan + Supabase: buat, tunggu, cek kebocoran teks terkunci, buka kunci, hapus | token |
| `pnpm ui-smoke` | Playwright: seluruh wizard sampai laporan, screenshot di `eval-output/shots/` | token |

Fixture di `fixtures/` adalah chat sintetis (dibuat `fixtures/generate.ts`). Jangan commit chat asli.

## Hasil ukur Fase 0 (chat sintetis, belum chat nyata)

| Chat | Pesan | Waktu | Token input | Token output | Cache read |
|---|---|---|---|---|---|
| Grup kantor (Mas Topik, dibaca langsung) | 1.074 | 88 dtk | 19,8 rb (+46,2 rb cache write) | 20,2 rb | 369,7 rb |
| Berdua (Mbak Gendis, lewat catatan Haiku) | 2.665 | 117 sampai 145 dtk | 112 sampai 119 rb | 31 sampai 39 rb | 55 sampai 79 rb |

Per 1.000 pesan: output sekitar 12 sampai 19 rb token. Harga per token belum diverifikasi, jadi biaya rupiah per laporan belum dihitung (PRD bagian 14). Bagian gratis sekitar 20 sampai 24 persen isi laporan. Validasi membuang 0 sampai 1 kalimat per laporan di fixture ini.

Catatan: hasil sintetis terlalu rapi dibanding chat nyata. Angka asli baru bisa diambil dari 5 sampai 10 chat nyata (PRD 13).

## Yang belum dikerjakan

- Pembayaran (Midtrans atau Xendit), email, kartu bagikan, mode bagikan dengan redaksi (PRD Fase 1 dan 2).
- Persona Bang Ojan, Kak Sasa, Bude Sri.
- Kajian hukum UU PDP, verifikasi kebijakan retensi penyedia model, dan harga token (PRD bagian 14).
- Avatar persona, ikon, dan gambar Open Graph (dibuat Acho).
- Uji dengan export WhatsApp nyata Android dan iOS (parser baru diuji dengan sampel sintetis dan format yang didokumentasikan).
- Komentar persona per layar Wrapped, stopword Jawa dan Sunda yang bisa diperbarui tanpa deploy.
- Pemeriksa deteksi krisis dan filter identitas masih lewat instruksi prompt, belum ada validator kode.
