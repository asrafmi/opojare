# Opo Jare Liyane?

SaaS analisis chat WhatsApp untuk pasar Indonesia. Produk dan keputusan ada di [docs/PRD.md](docs/PRD.md), aturan isi laporan di [docs/panduan-laporan.md](docs/panduan-laporan.md), konvensi kode di [docs/CODING_CONVENTIONS.md](docs/CODING_CONVENTIONS.md).

Status: **Fase 0 (prototype)**, alur utamanya sudah jalan dari unggah sampai laporan. Tanpa pembayaran, tanpa email, tanpa akun. Rincian ada di bagian [Status progres](#status-progres).

## Status progres

Terakhir diperbarui: 19 Desember 2026. Fase 0 hampir selesai: yang tersisa tinggal uji dengan chat nyata dan beberapa keputusan produk.

### Selesai dan sudah dicek

| Bagian | Keterangan |
|---|---|
| Wizard 7 langkah | Jenis chat, unggah, cek peserta, nama dan "ini saya", bahasa, konfirmasi. Saat ini hanya **Romantis** dan **Grup teman** yang tampil (flag `ENABLED_CATEGORY_IDS` di `src/components/wizard/types.ts`). Kategori lain disembunyikan sampai persona-nya siap. |
| Parsing di browser | Zip dan txt, format Android dan iOS (sampel sintetis), nomor HP disamarkan sebelum dikirim. |
| Chat Wrapped | 7 layar, dihitung di browser, gratis. |
| Pipeline laporan | Mas Topik (grup) dan Mbak Gendis (romantis): catatan per periode, kerangka, tulis tiap bagian, validasi angka dan kutipan. Berjalan di proses Node lewat `after()`, status di tabel `reports`, klien polling. |
| Halaman laporan | Bagian terkunci tidak pernah dikirim ke browser (teks pengisi dari server), buka kunci palsu lewat `ALLOW_FAKE_UNLOCK`, hapus laporan, retensi otomatis `pg_cron`. |
| Pencatatan token | Tabel `llm_calls` mencatat token tiap panggilan, tanpa isi chat. |
| Visual persona | Avatar lima persona, foto nongkrong di hero landing, tokoh berdiri di tiap section landing (Mas Topik, Mbak Gendis, Bude Sri) dan di halaman privasi (Bang Ojan dan Kak Sasa). Komponen: `PersonaAvatar`, `Standee`. |
| Gaya bahasa UI | Semua teks UI sudah mengikuti aturan "kekinian dan typing ganteng" ([konvensi bagian 8](docs/CODING_CONVENTIONS.md)). Isi laporan persona tidak termasuk, itu diatur prompt persona. |
| Persiapan pembayaran iPaymu | Harga dihitung server (Rp29.000, Rp59.000 di atas 10.000 pesan), tanda tangan request beserta test, kartu gembok baru (harga, ikon gembok, ujung bagian gratis memudar) dan layar peralihan. Tabel `orders` sudah diterapkan di Supabase, dan inti bayar (buat pembayaran, cek ulang transaksi, buka laporan) sudah diuji ke sandbox. Route bayar, callback, halaman kembali, dan pesan "lagi dicek" sudah jadi dan diuji penuh di sandbox. Callback asli dari iPaymu belum pernah diterima (perlu domain publik). Tombol bayar tetap mati kecuali `PAYMENT_ENABLED=true`. Rencana dan sisa tahapan di [docs/payment-ipaymu.md](docs/payment-ipaymu.md). |
| Tombol | Satu komponen `Button` dan `ButtonLink`: kursor pointer, hover mengecil 98% dan naik sedikit, tidak aktif saat disabled. |
| Pengecekan | `pnpm typecheck`, `pnpm lint`, `pnpm test` (77 tes), dan `pnpm build` lolos pada pemeriksaan terakhir. `pnpm ui-smoke` (wizard sampai hapus laporan di layar 390px) dan `pnpm e2e` belum dijalankan ulang sejak perubahan kartu gembok. |

### Belum dikerjakan

**Produk dan keputusan (menunggu keputusan Acho)**
- Slot dan prompt Mas Topik masih berorientasi kantor (mis. "Hierarki Kekuasaan: Siapa Bos Asli, Siapa Badut"). Perlu diputuskan apakah disesuaikan untuk grup teman, karena sekarang Grup teman dibaca Mas Topik.
- Label Bang Ojan "(Tongkrongan), segera hadir" di landing perlu ditinjau, karena tongkrongan sekarang sudah dibaca Mas Topik.
- Halaman tunggu belum menampilkan avatar persona (respons status belum membawa persona).
- Gambar Open Graph (bisa dari foto nongkrong) dan ikon aplikasi.

**Kualitas dan verifikasi**
- Uji dengan 5 sampai 10 export WhatsApp nyata (Android dan iOS). Sampai sekarang hanya chat sintetis, jadi ukuran kualitas laporan dan biaya belum mewakili dunia nyata (PRD bagian 13).
- Pemeriksa deteksi krisis dan filter identitas masih lewat instruksi prompt, belum ada validator kode.
- Komentar persona per layar Wrapped, dan stopword Jawa dan Sunda yang bisa diperbarui tanpa deploy.
- Belum ada pengecek otomatis untuk aturan copy UI (huruf digandakan, tanpa tanda hubung). Saat ini dijaga manual lewat checklist di konvensi bagian 12.

**Hukum dan keamanan (wajib sebelum versi berbayar)**
- Kajian hukum UU PDP, dan verifikasi kebijakan retensi serta pemakaian data penyedia model (PRD bagian 14). Halaman privasi masih berlabel draf.
- Kunci Anthropic dan Supabase pernah terpapar di percakapan, jadi sebaiknya diputar (rotate) sebelum dipakai di luar prototype.

**Fase berikutnya (di luar Fase 0)**
- Pembayaran iPaymu: uji callback asli, lalu syarat produksi ([rencana](docs/payment-ipaymu.md) Tahap 5). Lalu email berisi link rahasia, kartu bagikan, mode bagikan dengan redaksi (PRD Fase 1).
- Persona Bang Ojan, Kak Sasa, Bude Sri, laporan lanjutan, kartu Instagram Story (PRD Fase 2).
- Deploy ke host dengan proses Node yang hidup lama, dan beta tertutup 50 sampai 100 user.

## Stack

Next.js 16 (App Router, route handler), Supabase Postgres, Anthropic API. Tanpa Redis/BullMQ: laporan dibuat di proses Node lewat `after()`, statusnya disimpan di tabel dan di-polling klien.

## Menjalankan

```bash
pnpm install
cp .env.example .env.local   # isi ANTHROPIC_API_KEY, SUPABASE_*; ALLOW_FAKE_UNLOCK=true untuk tombol buka tanpa bayar
pnpm db:push                 # terapkan migrasi ke Supabase
pnpm dev                     # atau: pnpm build && pnpm start
```

Buat mencoba pembayaran di sandbox, isi `IPAYMU_VA`, `IPAYMU_API_KEY`, `APP_BASE_URL`, dan `PAYMENT_ENABLED=true` ([rencana](docs/payment-ipaymu.md)).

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

Per 1.000 pesan: output sekitar 12 sampai 19 rb token. Model yang dipakai: Sonnet 5.5 untuk menulis dan Haiku 5.5 untuk catatan per periode. Dengan harga resmi (Sonnet 5.5: $2 input, $10 output per juta token; Haiku 5.5: $0,10 input, $0,50 output untuk prompt sampai 100 rb token; cache read jauh lebih murah), satu laporan sekitar $0,34 sampai $0,39, atau kira kira Rp5.600 sampai Rp6.500 dengan asumsi kurs Rp16.500 per dolar. Angka ini dari chat sintetis, jadi anggap perkiraan kasar. Bagian gratis sekitar 20 sampai 24 persen isi laporan. Validasi membuang 0 sampai 1 kalimat per laporan di fixture ini.

Catatan: hasil sintetis terlalu rapi dibanding chat nyata. Angka asli baru bisa diambil dari 5 sampai 10 chat nyata (PRD 13).
