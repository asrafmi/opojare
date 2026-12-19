# CODING_CONVENTIONS.md: Konvensi Kode Opo Jare Liyane?

Aturan ini berlaku untuk kontributor dan asisten AI (Claude Code, Copilot, dll.). Isinya diturunkan dari keputusan di [PRD.md](PRD.md), aturan teknis di [CLAUDE.md](../CLAUDE.md), dan stack Fase 0. Kalau ada yang bertentangan dengan PRD, PRD menang; perbaiki dokumen ini.

Repo ini baru mulai, jadi tidak ada "kode lama" sebagai alasan. Semua aturan berlaku sejak commit pertama.

---

## 1. Stack dan batasannya

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript strict | Satu aplikasi, tanpa monorepo |
| API | Route handler Next.js (`app/api/**/route.ts`) | Tanpa NestJS, tanpa server terpisah |
| Database | Supabase (PostgreSQL), project hosted | Lewat `@supabase/supabase-js` + migrasi SQL ala `hris-app`. Tanpa Redis, tanpa Supabase Auth, tanpa ORM tambahan |
| Pekerjaan latar | Proses Node yang sama, status di tabel Postgres | **Tanpa BullMQ**, lihat bagian 5 |
| HTTP | axios, lewat `src/lib/http.ts` | Dipakai browser dan server |
| LLM | Anthropic API (`@anthropic-ai/sdk`) | Satu-satunya provider. Nama model dari `process.env` |
| Styling | Tailwind CSS v4 dengan token dari PRD 6B | Tanpa pustaka komponen berat |
| Test | Vitest | Untuk logika murni (parser, statistik, validator) |
| Paket | pnpm | Satu lockfile, di-commit |

Tidak ada dependensi baru tanpa alasan tertulis di PR. Sebelum menambah paket, cek apakah 20 baris kode sendiri sudah cukup.

**Batasan deploy:** pekerjaan latar berjalan di proses Node yang hidup lama (VPS/Docker, `next start`). Jangan deploy ke platform serverless yang mematikan proses setelah response; pipeline laporan akan terpotong.

---

## 2. Prinsip inti

### KISS: tulis yang paling sederhana yang berfungsi
- Pilih solusi paling lurus sebelum menambah abstraksi. Tiga baris yang mirip lebih baik daripada helper yang dipakai sekali.
- Jangan menambah opsi, flag, atau config untuk kebutuhan yang belum ada. Tanpa akun: jangan menyiapkan tabel atau field untuk itu. Pembayaran mengikuti [payment-ipaymu.md](payment-ipaymu.md).
- Satu fungsi, satu alur yang bisa dibaca dari atas ke bawah. Hindari nesting lebih dari 3 level; pakai early return.
- Kode yang jelas tidak butuh komentar (aturannya di bagian 3).

### DRY: satu pengetahuan, satu tempat
- Duplikasi **logika/aturan bisnis** harus disatukan. Duplikasi yang kebetulan mirip tapi alasan berubahnya beda boleh dibiarkan.
- Aturan tiga: ekstrak setelah kemunculan ketiga, bukan kedua.
- Konstanta, label, daftar stopword, dan konfigurasi persona didefinisikan sekali dan di-import.
- Tipe data yang melewati batas browser ke server (hasil parse chat, payload laporan) didefinisikan **sekali** di `src/lib/types/` dan dipakai kedua sisi.
- UI: warna, font, radius datang dari token (bagian 8), bukan ditulis ulang per komponen.

### Pustaka pihak ketiga dibungkus
Kode aplikasi memanggil modul kita, bukan pustakanya, supaya ganti pustaka cukup ubah satu tempat.

| Pustaka | Satu satunya pengimpor |
|---|---|
| axios | `src/lib/http.ts` (dijaga ESLint). Jangan pakai `fetch` langsung di `src/` |
| `@anthropic-ai/sdk` | `src/lib/llm/` |
| `@supabase/supabase-js` | `src/lib/supabase/` |
| JSZip | `src/lib/parser/read-zip.ts` |
| clsx, tailwind-merge | `src/lib/cn.ts` |

Dikecualikan: React dan Next (framework), zod (bahasa skema yang dipakai lintas modul), dan skrip di `scripts/`.

### SOLID
| Prinsip | Artinya di repo ini | Contoh |
|---|---|---|
| **S**ingle Responsibility | Satu fungsi/modul/komponen punya satu alasan untuk berubah. | Route handler hanya validasi + panggil service. Parser tidak menghitung statistik. |
| **O**pen/Closed | Tambah perilaku dengan kode baru, bukan membongkar yang lama. | Persona baru = satu entri di `src/lib/personas/` + satu file prompt, bukan `if (persona === ...)` baru di pipeline. |
| **L**iskov Substitution | Pengganti harus bisa dipakai tanpa pemanggil tahu bedanya. | Semua persona memenuhi tipe `Persona` yang sama. |
| **I**nterface Segregation | Tipe dan props kecil dan fokus. | Komponen hanya menerima props yang dipakai, bukan satu objek `report` utuh. |
| **D**ependency Inversion | Logika inti tidak tahu detail infrastruktur. | Pipeline menerima fungsi `callLlm` lewat parameter, jadi bisa dites dengan LLM palsu. Jangan `import` klien Anthropic di dalam fungsi pengukur/validator. |

---

## 3. Aturan umum

- **TypeScript `strict: true` di semua kode.** Dilarang `any`; pakai tipe konkret atau `unknown` + penyempitan. Dilarang `@ts-ignore` tanpa alasan satu baris.
- Nama: `camelCase` variabel/fungsi, `PascalCase` tipe/komponen, `UPPER_SNAKE_CASE` konstanta, `kebab-case` untuk nama file non-komponen, `PascalCase.tsx` untuk komponen. Boolean diawali `is/has/can/should`.
- Fungsi pendek dan menamai satu hal. Parameter lebih dari 3 → pakai objek.
- Tangani error di tempat yang bisa berbuat sesuatu atasnya. Jangan menelan error (`catch {}` kosong) dan jangan `console.log` lalu lanjut seolah berhasil.
- Hapus kode mati, import tak terpakai, dan `console.log` debug sebelum commit.

### Privasi dan log (aturan paling keras)
- **Log tidak boleh berisi isi chat**: tidak teks pesan, tidak nama peserta, tidak kutipan, tidak potongan prompt atau response LLM. Log hanya boleh berisi id laporan, jumlah pesan, durasi, jumlah token, kode error.
- Jangan pernah log secret: API key, `DATABASE_URL`, isi `.env`.
- Jangan commit `.env*` (kecuali `.env.example`), data chat asli, atau hasil laporan dari chat asli. Chat uji di repo hanya **sintetis** (`fixtures/`).
- Nomor HP disamarkan **di browser** sebelum apa pun dikirim ke server. Server tidak boleh bergantung pada klien yang jujur: validasi ulang dan samarkan lagi (pola nomor) saat menerima.
- Error ke klien berisi pesan umum dan kode; detail teknis hanya di log server (tanpa isi chat).

### Komentar
- **Kode yang baik tidak butuh komentar.** Sebelum menulisnya, perjelas nama, pecah fungsi, atau pakai tipe.
- Komentar hanya untuk **alasan** yang tidak terbaca dari kode: keputusan privasi/keamanan, batasan platform, jebakan format WhatsApp.
- Singkat: satu baris, paling panjang dua. Penjelasan panjang masuk ke `docs/`.
- Jangan mengulang isi kode atau nama. Jangan menyimpan kode yang dijadikan komentar.

### Konfigurasi lewat `process.env`
- Nilai yang berbeda antar deployment atau diubah tanpa mengubah kode (kunci API, nama model, batas pesan, TTL retensi, timeout, URL database) **dibaca dari `process.env`**.
- Tetap konstanta di kode: pola regex format WhatsApp, nama bagian laporan, ambang yang merupakan bagian dari desain produk (jeda 6 jam untuk "memulai obrolan").
- Semua variabel dibaca di **satu modul** `src/lib/env.ts`, dengan validasi dan nilai bawaan di situ. Nilai tidak sah → gagal jelas saat dipakai, bukan diam-diam salah.
- Baca saat dipakai (fungsi), bukan `const` di tingkat modul, supaya mudah dites.
- Setiap variabel baru dicatat di `.env.example` (nilai kosong).
- Variabel tanpa prefix `NEXT_PUBLIC_` tidak boleh sampai ke browser. Jangan memakai `NEXT_PUBLIC_` untuk apa pun yang rahasia.
- Variabel Fase 0: `ANTHROPIC_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (server saja), `SUPABASE_PUBLISHABLE_KEY` (belum dipakai; browser tidak menyentuh Supabase), `SUPABASE_DB_PASSWORD` (hanya untuk `db:push`), serta nama model, batas, dan TTL. Daftar lengkap di `.env.example`.
- Rahasia hidup di `.env.local` (di-gitignore). Jangan menempel key ke kode, dokumen, issue, atau commit.

---

## 4. Struktur proyek

```
src/
  app/                    # halaman dan route handler (tipis)
    api/<resource>/route.ts
    (halaman)/page.tsx
  components/             # komponen UI; components/ui/ untuk primitif
  lib/
    parser/               # parse zip + _chat.txt (jalan di browser DAN bisa dites di Node)
    stats/                # statistik Wrapped dan metrik persona (fungsi murni)
    personas/             # definisi persona + prompt (lihat bagian 6)
    report/               # pipeline: ringkas, tulis, validasi, kunci/paywall
    llm/                  # satu-satunya tempat yang menyentuh SDK Anthropic
    payments/             # harga dan iPaymu
    api-client.ts         # satu-satunya tempat browser memanggil API
    http.ts               # pembungkus axios
    supabase/             # klien admin, query per tabel, database.types.ts (hasil generate)
    types/                # tipe bersama browser dan server
    env.ts                # satu-satunya tempat membaca process.env
  styles/tailwind.css     # token @theme
prompts/                  # teks prompt per persona dan tahap (bukan hardcode di kode)
fixtures/                 # chat sintetis untuk test
supabase/
  config.toml
  migrations/             # <timestamp>_<nama>.sql
docs/
```

Aturan:
- `lib/parser` dan `lib/stats` **tidak mengimpor** React, Next, DB, atau SDK. Fungsi murni: input → output. Ini yang membuatnya bisa jalan di browser dan dites di Vitest.
- Kode yang hanya boleh jalan di server (`lib/supabase`, `lib/llm`, `lib/report`, `lib/env`) diawali `import 'server-only'`.
- Komponen `"use client"` hanya kalau butuh state/efek/event. Default Server Component.

---

## 5. Route handler dan pekerjaan latar (tanpa antrian)

### Route handler
- **Tipis**: baca request, validasi input, panggil fungsi di `lib/`, kembalikan `NextResponse`. Tanpa logika bisnis.
- Validasi input di batas sistem (body, query, param) dengan **zod**. Jangan percaya input mentah.
- Bentuk response konsisten: sukses `{ data }`, gagal `{ error: { code, message } }` dengan status HTTP yang benar. `message` ditulis untuk pengguna dalam Bahasa Indonesia.
- Batasi ukuran body dan jumlah pesan (nilai dari env). Tolak lebih awal.

### Pekerjaan latar tanpa BullMQ
Pembuatan laporan memakan menit, jadi tidak boleh menahan request.

1. `POST /api/reports` menyimpan data chat (sudah disamarkan) dan membuat baris `reports` dengan `status = 'queued'`, lalu **segera** mengembalikan `reportId`.
2. Pekerjaan dijalankan lewat `after()` dari `next/server` (atau fungsi async yang sengaja tidak di-`await`) di proses yang sama. Pipeline memperbarui `status` dan `progress` di tabel.
3. Klien polling `GET /api/reports/[id]/status` tiap beberapa detik.
4. Setiap tahap pipeline **idempotent** dan menyimpan hasil antara (catatan per periode) ke DB. Kalau proses restart, laporan yang `status = 'processing'` dan `updated_at` lebih tua dari ambang (env) ditandai `failed` atau dilanjutkan dari tahap terakhir. Jangan menjalankan ulang tahap yang hasilnya sudah ada.
5. Batas konkurensi pipeline (env, bawaan kecil) lewat penghitung sederhana di dalam proses. Kalau penuh, status tetap `queued` dan diambil oleh pemeriksa berkala. Tidak perlu pustaka.

Ini cukup untuk Fase 0 (satu proses, beban rendah). Kalau nanti butuh skala, PRD bagian 10 sudah menyebut antrian; ganti di belakang satu fungsi `enqueueReport()` supaya pemanggil tidak berubah.

---

## 6. Database (Supabase)

Mengikuti pola `hris-app` (`MIGRATIONS.md`), dengan satu perbedaan penting: **tidak ada akun dan tidak ada Supabase Auth**, jadi semua akses data lewat server.

### Migrasi
- Setiap perubahan skema = satu file di `supabase/migrations/<timestamp>_<nama_deskriptif>.sql`, dibuat dengan `pnpm db:migrate <nama>` (`supabase migration new`).
- **Jangan edit migrasi yang sudah di-apply**, jangan hapus, jangan lompati penomoran. Salah? Buat migrasi baru yang memperbaiki.
- Jangan mengubah skema langsung lewat SQL Editor dashboard. Semua lewat file migrasi di git.
- Setelah migrasi: `pnpm db:push` ke remote. Skrip ini (`scripts/db-push.mjs`) memakai `pg` dan password database dari `.env.local`, lalu mencatat versi di `supabase_migrations.schema_migrations` sehingga tetap kompatibel dengan `supabase db push`.
- Tipe baris tabel ditulis tangan di `src/lib/supabase/rows.ts` selama CLI Supabase belum bisa dipakai untuk generate tipe. Ubah tabel → ubah `rows.ts` di commit yang sama.
- Tabel baru wajib `enable row level security` dan memberi hak hanya ke `service_role` (lihat migrasi `grant_service_role`; default privilege sudah mengurusnya untuk tabel berikutnya).
- SQL ditulis idempoten bila wajar (`create table if not exists`), nama tabel dan kolom `snake_case`, semua timestamp `timestamptz`.

### Akses data
- **RLS aktif di setiap tabel** (`alter table ... enable row level security`), **tanpa policy**, dan hak akses `anon`/`authenticated` dicabut. Artinya key publik tidak bisa membaca apa pun; hanya server dengan secret key (`service_role`) yang bisa. Ini diverifikasi di `pnpm e2e`.
- Klien admin dibuat sekali di `src/lib/supabase/admin.ts` (singleton, `persistSession: false`, `autoRefreshToken: false`) memakai `SUPABASE_URL` dan `SUPABASE_SECRET_KEY`, bertipe `Database`. Hanya diimpor dari kode server.
- **Secret key tidak pernah ke browser**: tidak ada `NEXT_PUBLIC_`, tidak ada impor dari komponen klien, tidak dikembalikan di response.
- Query dikelompokkan per tabel di `lib/supabase/` (mis. `reports.ts`). Route handler memanggil fungsi di `lib/`, tidak memakai klien Supabase langsung.
- Operasi yang harus atomik (hapus laporan + data chat, ubah status dengan syarat) dibuat sebagai fungsi SQL (`rpc`) di migrasi, bukan beberapa panggilan terpisah dari server.
- Error Supabase selalu diperiksa (`if (error)`); jangan mengabaikan `error` lalu memakai `data` yang `null`.
- **Id publik laporan**: acak kriptografis, panjang (≥ 22 karakter base64url, `crypto.randomBytes`). Bukan auto-increment, bukan UUID v1. Id internal boleh berbeda dari id yang tampil di URL.
- **Retensi**: setiap laporan punya `expires_at` (bawaan 1 bulan, di SQL). Teks chat mentah (`report_chats.expires_at`) dipendekkan menjadi `CHAT_RETENTION_HOURS` (bawaan 24 jam) begitu laporan selesai, karena Fase 0 menulis laporan lengkap sekali jalan. Penghapusan dijalankan job `pg_cron` tiap jam (`purge_expired()`), dan baris kedaluwarsa dianggap tidak ada saat dibaca.
- Teks laporan yang **terkunci** disimpan di DB, tetapi tidak pernah dimasukkan ke objek yang dikembalikan ke klien. Response laporan dibangun lewat satu fungsi `toPublicReport()` yang mengganti bagian terkunci dengan teks pengisi (lihat bagian 7).
- Tombol "hapus laporan ini" menghapus laporan **dan** data chat terkait dalam satu transaksi.
- Tidak ada kolom untuk nama asli, email, atau nomor di Fase 0.

---

## 7. LLM (Anthropic) dan kualitas laporan

### Penggunaan
- Semua panggilan lewat `src/lib/llm/`. Modul lain memanggil fungsi seperti `generateText({ model, system, messages })`, tidak mengimpor SDK.
- Nama model dari env: satu untuk tahap ringkas (murah), satu untuk tahap tulis. Jangan menulis ID model di kode.
- Prompt hidup di `prompts/` sebagai file teks, dimuat saat dipakai. Prompt persona mengikuti [panduan-laporan.md](panduan-laporan.md); jangan menyalin ulang aturan ke kode.
- Timeout, jumlah retry (dengan backoff), dan `max_tokens` dari env. Error 429/5xx di-retry; error 4xx lain tidak.
- **Catat biaya**: setiap panggilan menyimpan `input_tokens`, `output_tokens`, tahap, dan model ke tabel (tanpa isi). Ini output utama Fase 0: biaya per 1.000 pesan.
- Pakai prompt caching untuk bagian prompt yang sama antar panggilan (system prompt + catatan berjalan) bila itu memotong biaya yang terukur.

### Pagar kualitas (tidak boleh dilewati)
Urutan tetap, dan laporan tidak disimpan sebagai `done` sebelum semuanya lewat:

1. **Angka dari kode.** LLM menerima statistik sebagai data dan diminta mengutipnya. Hasil dicek: setiap angka di laporan harus ada di hasil statistik (F10). Angka yang tidak cocok → ganti dari statistik atau buang kalimatnya.
2. **Kutipan verbatim.** Setiap kutipan dicek ada persis (setelah normalisasi spasi/karakter tak terlihat) di data chat dan dikaitkan ke pengirimnya (F9). Tidak cocok → dibuang. Fungsi pengecek adalah fungsi murni dengan test.
3. **Filter konten.** Nomor HP, rekening, OTP, alamat lengkap dibuang dari output (F11).
4. **Aturan persona.** Larangan khusus per persona (PRD 5) diuji lewat test yang memeriksa struktur output dan, bila perlu, lewat satu panggilan pemeriksa. Mbak Gendis tidak memberi nilai huruf.
5. **Teks pengisi untuk bagian terkunci** dibuat di server dari kalimat bagian gratis dan potongan chat netral. Potongan yang memuat uang, utang, atau kesehatan **tidak boleh** dipakai (daftar kata kunci di satu modul, dengan test).

### Output terstruktur
- Minta output LLM sebagai JSON terstruktur per bagian (judul, paragraf, kutipan dengan id pesan), lalu divalidasi dengan zod. Jangan mem-parse teks bebas dengan regex.
- Kutipan diminta sebagai **referensi** (id/indeks pesan), lalu teksnya diambil dari data asli oleh kode. Ini lebih kuat daripada memeriksa teks yang ditulis ulang model.

### Kegagalan
- Gagal di tengah pipeline → `status = 'failed'` dengan `error_code`, hasil antara tetap disimpan agar bisa dilanjutkan. Tidak ada laporan setengah jadi yang tampil seolah selesai.

---

## 8. Frontend dan UI

### Komponen
- Server Component secara bawaan; `"use client"` hanya bila perlu.
- Satu komponen satu tugas. Komponen > 200 baris harus dipecah. Logika yang dipakai ulang → hook di `src/hooks/` atau fungsi di `lib/`.
- Props bertipe. Jangan mengubah props. Event lewat callback props.
- Parsing zip dan statistik di browser berjalan di **Web Worker** supaya UI tidak macet untuk chat besar.
- Panggilan API dari klien lewat satu lapisan (`src/lib/api-client.ts`), bukan `fetch` tersebar di komponen.

### Token desain (PRD 6B)
1. **Hanya token, tanpa hex mentah.** Warna, font, dan radius didefinisikan di `src/styles/tailwind.css` (`@theme`): kertas, garis, margin, pulpen biru, tinta merah, pensil, stabilo kuning, stabilo hijau. Butuh warna baru? Tambah token semantik, bukan `bg-[#fdf4e2]`.
2. Huruf: Young Serif (judul), Figtree (isi dan UI), Caveat (coretan pendek persona, minimal 24 px), Rubik Mono One (judul kartu bagikan saja). Dimuat lewat `next/font`.
3. Class Tailwind tanpa prefix. Pakai `cn()` untuk menggabung class.
4. Garis buku tulis hanya di halaman laporan dan landing, **tidak** di formulir unggah dan pembayaran.
5. Warna untuk pustaka pihak ketiga (chart) diambil dari token, bukan ditulis ulang.
6. Notifikasi singkat lewat satu mekanisme toast. Pesan yang wajib dibaca memakai alert inline.

### Aturan konten persona di UI
- Mbak Gendis tidak memberi nilai huruf; coretannya catatan pinggir pensil biru, bukan tinta merah.
- Coretan merah tidak boleh menandai hal sensitif (utang, kesehatan, kehilangan, konflik keluarga berat).
- Paling banyak 3 coretan per bagian.
- Layar Wrapped 4 sampai 6 tersembunyi dari kartu bagikan secara default.

### Aksesibilitas (wajib)
- Semua input punya `<label>` yang terlihat; placeholder bukan label.
- Tombol berisi ikon saja punya `aria-label`. Ikon dekoratif `aria-hidden="true"`.
- Fokus keyboard terlihat. Target sentuh ≥ 44 px.
- Kontras teks ≥ 4.5:1; tinta merah #D94A3D hanya untuk teks ≥ 24 px, teks kecil memakai versi lebih gelap. Status tidak hanya dibedakan lewat warna.
- Pesan error dekat kolomnya, tidak menghapus input pengguna, `role="alert"` untuk yang penting.
- Hormati `prefers-reduced-motion`.
- Desain mobile dulu: sebagian besar user membuka dari ponsel. Cek di lebar 360 px.

### Copy (gaya bahasa UI)
Berlaku untuk **setiap kalimat yang dirender di UI**: judul, deskripsi, tombol, placeholder, pesan error, status, teks privasi, metadata halaman, dan pesan API yang bisa sampai ke layar. Suaranya: teman yang ngobrol, bukan formulir kantor.

1. **Kekinian, jangan baku.** Pakai kata sehari hari: `tidak` jadi `ngga`, `sudah` jadi `udah`, `saja` jadi `aja`, `sangat` jadi `banget`, `kalau` jadi `kalo`, `supaya` jadi `biar`, `untuk` jadi `buat`, `kemudian` jadi `terus`, `bagaimana` jadi `gimana`, `saya` jadi `aku`, `hanya` jadi `cuma`, `sebentar` jadi `bentar`. Awalan `me-` boleh dilonggarkan (`membaca` jadi `baca`, `menulis` jadi `nulis`, `disamarkan` jadi `disamarin`). Sapaan ke user selalu `kamu`, tidak pernah `Anda` atau `Bapak/Ibu`.
2. **Typing ganteng: gandakan huruf terakhir kata.** Contoh: `gratis` jadi `gratiss`, `kamu` jadi `kamuu`, `hasilnya` jadi `hasilnyaa`, `banget` jadi `bangett`, `yuk` jadi `yukk`, `nih` jadi `nihh`. Hurufnya apa pun di akhir kata (vokal maupun konsonan).
   - **Pilih lewat intonasi.** Bayangkan kalimatnya diucapkan. Kata yang biasanya diucapkan agak panjang (kata penekanan, sapaan, kata sifat, kata kerja, kata penutup seperti `yaa`, `nihh`, `dongg`) digandakan. Kata tugas pendek (`yang`, `di`, `ke`, `dan`, `atau`) dibiarkan. Kira kira 1 dari 2 sampai 3 kata per kalimat.
   - **Kata terakhir tiap kalimat memakai 3 huruf akhir**, bukan 2: `hasilnyaaa`, `gratisss`, `yukkk`, `bangettt`. Berlaku untuk judul dan subjudul yang berbentuk kalimat, deskripsi, error, dan catatan kaki.
   - Contoh utuh: "Kamuu pasti bakal sukaa dengan hasilnyaaa."
   - **Tombol dan label singkat:** huruf akhir cukup 2 kali (`Lanjutt`, `Kembalii`, `Pilih filee`).
   - **Jangan digandakan:** angka, tanggal, nama persona (Mas Topik), nama produk atau platform (WhatsApp, Wrapped, Anthropic), singkatan (HP, AI, UU PDP), dan data milik user (nama, jumlah pesan). Kalau kalimat berakhir dengan salah satunya, tambahkan kata penutup (`yaa`, `nihh`, `dehh`) dan tiga hurufkan kata itu, atau susun ulang kalimatnya.
3. **Pengecualian:** `aria-label`, `alt`, dan teks `sr-only` ditulis santai tapi **tanpa** huruf yang digandakan, supaya pembaca layar tidak membacanya aneh.
4. **Teks sensitif** (privasi, persetujuan, error, hapus data): tetap bergaya santai, tapi fakta (durasi 24 jam atau 1 bulan, siapa yang bisa akses, nama layanan) harus jelas dan tidak berubah makna.
5. **Tetap berlaku:** tombol menyebut aksinya, error menjelaskan apa yang salah dan cara memperbaikinya, kalimat aktif. **Jangan memakai tanda hubung atau em dash** di teks untuk user (aturan CLAUDE.md); tulis `linknya`, `zipnya`, `pelan pelan`, bukan `link-nya`, `zip-nya`, `pelan-pelan`.
6. Jangan mengklaim hal yang belum benar secara teknis (misalnya "data kamu aman" tanpa dasar). Teks privasi mengikuti kenyataan sistem.
7. **Di luar aturan ini:** isi laporan yang ditulis persona. Suaranya diatur prompt persona (`prompts/persona-*.md`, panduan di `docs/panduan-laporan.md`), bukan oleh aturan copy UI.
8. Teks baru atau diubah wajib mengikuti aturan ini sebelum commit. Cek di checklist bagian 12.

---

## 9. Test

- Logika murni **wajib** punya test Vitest berdampingan (`*.test.ts`): parser (Android/iOS, 24 jam/AM-PM, multi-baris, pesan sistem, dihapus), statistik, penyamaran nomor, pengecek kutipan, pengecek angka, filter teks pengisi.
- Fixture chat **sintetis** di `fixtures/`. Jangan pernah memakai chat asli untuk test yang di-commit.
- Pipeline diuji dengan LLM palsu (lewat parameter `callLlm`), tidak memanggil API sungguhan di test otomatis.
- Satu skrip terpisah (`pnpm eval`) boleh memanggil API sungguhan untuk mengukur kualitas dan biaya; skrip itu tidak jalan di `pnpm test`.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` harus hijau sebelum commit.

---

## 10. Gaya dan alat

- Prettier: `singleQuote: true`, `trailingComma: "all"`, `semi: false`. Jalankan `pnpm format`.
- ESLint: `next/core-web-vitals` + `typescript-eslint` recommended.
- Import mutlak lewat alias `@/` untuk `src/`.
- Skrip standar di `package.json`: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `format`, `db:migrate` (buat migrasi baru), `db:push` (terapkan migrasi), serta skrip uji dengan layanan sungguhan: `eval` (pipeline + Anthropic, tanpa DB), `e2e` (server berjalan + Supabase), `ui-smoke` (Playwright). Ketiganya memakai chat sintetis dan memakan biaya token; tidak ikut `pnpm test`.

---

## 11. Git

Conventional Commits:

```
<type>(<scope>): <ringkasan imperatif, huruf kecil>
```

| Type | Dipakai untuk |
|---|---|
| `feat` | fitur baru |
| `fix` | perbaikan bug |
| `refactor`, `test`, `docs`, `chore`, `style`, `build`, `ci` | sisanya |

- Satu commit satu perubahan yang utuh. Jangan mencampur refactor dengan fitur.
- Branch dari `main`.
- Jangan commit `.env*` (kecuali `.env.example`), `node_modules`, `.next`, `supabase/.temp`, data chat asli.

---

## 12. Checklist sebelum commit

- [ ] Perubahan sekecil mungkin untuk tujuannya (KISS); tidak ada refactor tak terkait.
- [ ] Tidak ada logika/konstanta/gaya yang diduplikasi (DRY).
- [ ] Route handler tetap tipis; logika ada di `lib/` (SOLID).
- [ ] Tidak ada `any`, `console.log`, atau secret di kode/log.
- [ ] **Tidak ada isi chat di log, error, atau fixture.**
- [ ] Teks laporan terkunci tidak ikut ke response klien.
- [ ] Tabel baru: migrasi dibuat lewat `pnpm db:migrate`, RLS aktif tanpa policy publik, `rows.ts` diperbarui.
- [ ] Angka dan kutipan di laporan lewat validator.
- [ ] Nilai yang bisa diubah operator dibaca lewat `lib/env.ts` dan tercatat di `.env.example`.
- [ ] Komentar baru singkat dan hanya menjelaskan alasan.
- [ ] `pnpm lint`, `typecheck`, `test`, `build` hijau.
- [ ] UI baru: token + checklist aksesibilitas, dicek di 360 px dan desktop, tanpa em dash di copy.
- [ ] Copy UI baru memakai gaya kekinian dengan huruf akhir digandakan, dan kata terakhir tiap kalimat 3 huruf (bagian 8, Copy).
- [ ] Pesan commit mengikuti Conventional Commits.
