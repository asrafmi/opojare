# Implementasi Pembayaran iPaymu

Status: **sebagian dikerjakan.** Bagian yang tidak butuh kunci sudah jadi (harga, tanda tangan, kartu gembok, layar peralihan). Uji sandbox sudah (bagian 4). Database dan route bayar belum. Disusun 19 Desember 2026.

Payment gateway: [iPaymu](https://ipaymu.com/) API v2. Ini menggantikan kandidat Midtrans atau Xendit di [PRD](PRD.md) 7.5 dan di `CLAUDE.md`.

## 1. Cakupan

Satu pembelian: membuka laporan yang terkunci, sekali bayar, tanpa akun.

Di luar cakupan: laporan lanjutan, persona kedua, kupon, refund otomatis, dashboard admin.

Yang sudah siap di kode dan tidak perlu diubah: laporan lengkap sudah dibuat di awal, `reports.unlocked` menentukan terkunci atau tidak, dan `toPublicReport()` tidak pernah mengirim teks terkunci ke browser. Membayar cukup mengubah `unlocked` jadi `true`.

## 2. Keputusan

Disetujui Acho, 19 Desember 2026.

| # | Pertanyaan | Keputusan |
|---|---|---|
| K1 | Harga | Rp29.000 sampai 10.000 pesan, Rp59.000 di atasnya (termasuk 50.000 sampai 60.000, yang di PRD belum ada harganya) |
| K2 | Laporan lengkap dibuat di awal, atau sisanya baru setelah bayar (PRD 7.4A)? | Di awal (seperti sekarang) untuk integrasi sandbox. Putuskan ulang sebelum produksi |
| K3 | Kanal bayar | QRIS dan e-wallet (DANA, ShopeePay). Virtual Account dimatikan kalau halaman iPaymu bisa dibatasi |
| K4 | Email berisi link rahasia | Tahap terpisah (tahap 4), tapi wajib selesai sebelum menerima uang asli |
| K5 | Biaya gateway ditanggung siapa | Kita (`feeDirection: MERCHANT`), harga di layar sama dengan yang dibayar |

### Catatan untuk K2: unit economics

Biaya LLM terukur sekitar Rp5.600 sampai Rp6.500 per laporan lengkap (README, chat sintetis). Dengan target konversi 10% (PRD 12), 10 laporan menghabiskan Rp56.000 sampai Rp65.000 untuk 1 penjualan Rp29.000. Dengan harga itu, titik impas butuh konversi sekitar 19% sampai 23%, belum termasuk biaya server. Chat yang lebih panjang dari fixture kemungkinan lebih mahal lagi.

Pembanding untuk K1: referensi menagih €12,99 (sekitar Rp265.000) per laporan. Di Rp59.000, titik impas kita turun ke sekitar 10% sampai 11%. Daya beli pasarnya belum diuji (PRD 9).

Opsi hybrid (bagian gratis dan kerangka dulu, sisanya setelah bayar) menurunkan biaya user gratis, tapi besarnya belum diukur. Konsekuensinya: teks chat harus disimpan lebih dari 24 jam (teks halaman privasi ikut berubah) dan user menunggu lagi setelah bayar.

Integrasi pembayaran di dokumen ini tidak bergantung pada K2. Kalau nanti pindah ke hybrid, yang berubah hanya apa yang terjadi setelah status `paid`.

## 3. Fakta iPaymu

Sumber: [docs.ipaymu.com](https://docs.ipaymu.com/) dan [sample Node.js resmi](https://github.com/ipaymu/ipaymu-payment-v2-sample-nodejs). Hal yang belum pasti ada di bagian 4.

### Base URL dan kredensial

| Lingkungan | Base URL | VA dan API key |
|---|---|---|
| Sandbox | `https://sandbox.ipaymu.com/api/v2` | https://sandbox.ipaymu.com/integration |
| Produksi | `https://my.ipaymu.com/api/v2` (hanya terlihat di sample, sebagai komentar) | https://my.ipaymu.com/integration |

Kredensial sandbox dan produksi berbeda.

### Tanda tangan request

```
bodyHash     = hex(SHA256(bodyString))
stringToSign = "POST:" + VA + ":" + bodyHash + ":" + APIKEY
signature    = hex(HMAC_SHA256(stringToSign, APIKEY))
```

Header: `Content-Type: application/json`, `va`, `signature`, `timestamp` (`YYYYMMDDHHmmss`). `bodyString` yang di-hash harus string yang sama persis dengan yang dikirim. Cukup `node:crypto`, tidak perlu `crypto-js`.

### Redirect Payment: `POST /payment` (dipakai)

| Field | Isi kita |
|---|---|
| `product`, `qty`, `price` | `["Rapor Opo Jare Liyane, 19 Des 2026"]` (tanggal laporan), `["1"]`, `["29000"]` |
| `imageUrl` | Logo aplikasi (opsional) |
| `referenceId` | `orders.ref`, acak |
| `returnUrl`, `cancelUrl` | `<APP_BASE_URL>/bayar/kembali` |
| `notifyUrl` | `<APP_BASE_URL>/api/payments/ipaymu/notify` |
| `expired` | dalam **jam** |
| `feeDirection` | `MERCHANT` |

Respons: `Data.SessionID` dan `Data.Url`. User diarahkan ke `Data.Url`.

**Kenapa Redirect, bukan Direct:** Direct (`/payment/direct`) mewajibkan `name`, `phone`, dan `email` pembeli, dan field respons QRIS nya tidak didokumentasikan. Di Redirect, data pembeli opsional, jadi kita tidak perlu mengumpulkan nomor HP di produk yang tanpa akun.

### Cek transaksi: `POST /transaction`

Body: `transactionId` (wajib). Respons memuat `TransactionId`, `SessionId`, `ReferenceId`, `Amount`, `Fee`, `Status`, `PaidStatus`.

| `Status` | Arti | `orders.status` |
|---|---|---|
| 0 | Menunggu pembayaran | `pending` |
| 1 | Berhasil | `paid` |
| 6 | Berhasil, belum settlement | `paid` |
| 7 | Escrow | `paid` (pembeli sudah membayar, lihat bagian 4) |
| -2 | Kedaluwarsa | `expired` |
| 2, 4, 5 | Batal, error, gagal | `failed` |
| 3 | Refund | tidak diubah otomatis, dicatat di log |

`paid` hanya kalau `Status` 1, 6, atau 7 **dan** `PaidStatus` bernilai `paid`.

### Callback (`notifyUrl`)

* Method POST. Default `application/x-www-form-urlencoded`, bisa diganti JSON di dashboard.
* Field utama: `trx_id`, `sid`, `reference_id`, `status`, `status_code`, `amount`, `fee`.
* Payload juga memuat `buyer_name`, `buyer_email`, `buyer_phone`. **Jangan disimpan, jangan di-log.**
* Ada header `X-Signature`: HMAC SHA256 atas JSON body yang dinormalisasi dan diurutkan, dengan **nomor VA** sebagai kunci.
* Respons selain 200 membuat iPaymu mengulang, jadi satu pembayaran bisa datang lebih dari sekali.

### Biaya ([halaman pricing](https://ipaymu.com/id/pricing/))

| Kanal | Biaya | Settlement | Contoh di Rp29.000 |
|---|---|---|---|
| QRIS dinamis sampai Rp100.000 | 0,5% | H+2 | Rp145 |
| QRIS dinamis sampai Rp100.000, cair H+0 | 0,5% + 1,8% | H+0 | Rp667 |
| E-wallet (DANA, ShopeePay) | 3,5% | H+3 | Rp1.015 |
| Virtual Account | sekitar Rp3.500 sampai Rp4.500 (tabelnya ambigu) | | |

Tanpa biaya aktivasi dan bulanan.

## 4. Hasil uji sandbox

Diuji 19 Desember 2026 dengan [ipaymu-sandbox.mts](../scripts/ipaymu-sandbox.mts) dan [simulator callback](https://sandbox.ipaymu.com/send-notify) (tanpa login, menampilkan header dan body callback).

| # | Pertanyaan | Hasil |
|---|---|---|
| S1 | Transaksi bisa diikat ke order? | **Ya.** `SessionId` dan `ReferenceId` di `/transaction` sama persis dengan milik kita |
| S2 | Nominal mana yang dicocokkan? | **`SubTotal`**. Selalu sama dengan harga. `Amount` ikut bertambah kalau ada biaya escrow |
| S3 | Isi `returnUrl` saat kembali | GET dengan `?return=true` saja, **tanpa `trx_id`**. Konfirmasi bergantung pada callback |
| S4 | Kanal bisa dibatasi? | `paymentMethod: "qris"` menyisakan QRIS saja. Hanya satu nilai yang diuji |
| S5 | Halaman iPaymu minta data pembeli? | Ya: nama, nomor HP, email, dan centang syarat iPaymu |
| S6 | `product` atau `product[]` | `product` |
| S7 | Zona waktu `timestamp` | WIB diterima |
| S8 | Rumus `X-Signature` | Cocok dengan contoh simulator. Callback asli berformat form belum diuji |
| S9 | Minimum QRIS | Rp29.000 diterima |
| S10 | Tampilan halaman bayar | Bahasa Indonesia, rapi di HP, nama akun merchant dan nama produk tampil. Gambar produk kosong kalau `imageUrl` tidak dikirim |

Temuan lain:

* `returnUrl`, `cancelUrl`, dan `notifyUrl` wajib publik, **juga di sandbox**. `localhost` ditolak, dan layanan tunnel diblokir (`ngrok-free.app`).
* **Escrow tercentang dari awal** di halaman bayar. Pembeli membayar Rp29.522 (tambahan 1,8%), bukan Rp29.000. Status transaksinya `7`, `PaidStatus: paid`, callback `status: berhasil` dengan `transaction_status_code: 7`. Mengirim `escrow: false` di request diabaikan.
* `expired` memang dalam jam.
* Saat dev, `APP_BASE_URL` diisi URL publik apa saja. Callback dites dengan mengirim POST sendiri ke route lokal memakai `trx_id` sandbox yang asli, karena keputusan tetap diambil dari `/transaction`.

## 5. Desain

### 5.1 Alur

```
Laporan terkunci
  → klik "Buka rapor lengkap"
  → POST /api/reports/[publicId]/pay
      harga dihitung server, order dibuat, panggil iPaymu, set cookie
  → halaman bayar iPaymu
  → dua jalur:
      a. iPaymu → POST /api/payments/ipaymu/notify
           cek ulang ke /transaction → order paid + laporan terbuka
      b. user → GET /bayar/kembali → baca cookie → /laporan/[publicId]?bayar=cek
           halaman polling sampai terbuka
```

### 5.2 Aturan keamanan

1. **Callback cuma pemicu.** Kunci `X-Signature` adalah nomor VA, yang bukan rahasia kuat. Laporan hanya terbuka setelah `/transaction` (ditandatangani API key) bilang `paid`.
2. Transaksi harus cocok dengan order: `SessionId`, `ReferenceId`, **dan** `SubTotal` sama dengan `orders.amount`.
3. `provider_transaction_id` unik, jadi satu transaksi tidak bisa membuka dua laporan.
4. Harga selalu dihitung di server dari `reports.message_count`. Tidak ada nominal dari browser.
5. **`public_id` laporan tidak pernah dikirim ke iPaymu.** Link itu satu satunya kunci ke laporan pribadi. Karena itu `referenceId` memakai `orders.ref` dan `returnUrl` polos, dengan laporan diingat lewat cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
6. Nama produk generik: tanpa nama chat, nama peserta, atau persona.
7. Log hanya id order, id laporan, status, nominal, dan kode error.
8. `ALLOW_FAKE_UNLOCK` wajib `false` di produksi. Tolak juga di kode kalau `IPAYMU_BASE_URL` mengarah ke produksi.

### 5.3 Database

Migrasi baru `orders`:

```sql
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  report_id uuid references reports (id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'expired', 'failed')),
  amount int not null check (amount > 0),
  provider_session_id text,
  provider_transaction_id text unique,
  payment_url text,
  channel text,
  fee int,
  paid_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists orders_one_pending_idx
  on orders (report_id) where status = 'pending';

alter table orders enable row level security;
```

* `on delete set null`: catatan transaksi tetap ada setelah laporan dihapus, untuk pembukuan. Tabel ini tidak berisi data pribadi.
* Tambahkan trigger `set_updated_at` seperti di `reports`.
* Fungsi SQL `mark_order_paid(...)`: mengubah order jadi `paid` dan `reports.unlocked = true` dalam satu transaksi. Aman dipanggil berulang. Menjawab `paid`, `already`, atau `orphan` (laporannya sudah dihapus). Hanya `service_role` yang boleh memanggilnya.
* Versi yang dipakai ada di `supabase/migrations/20261219142116_orders.sql`.

### 5.4 File

| File | Isi |
|---|---|
| `src/lib/payments/ipaymu.ts` | Tanda tangan, buat pembayaran, cek transaksi. Satu satunya yang bicara ke iPaymu |
| `src/lib/payments/pricing.ts` | `priceFor(messageCount)`, fungsi murni |
| `src/lib/payments/checkout.ts` | `startCheckout()` dan `confirmPayment()`, gateway dimasukkan lewat parameter supaya bisa dites |
| `src/lib/supabase/orders.ts`, `rows.ts` | Query dan tipe `OrderRow` |
| `src/app/api/reports/[publicId]/pay/route.ts` | Mulai bayar |
| `src/app/api/payments/ipaymu/notify/route.ts` | Terima callback |
| `src/app/bayar/kembali/route.ts` | Arahkan balik ke laporan |
| `src/app/bayar/selesai/page.tsx` | Petunjuk kalau cookie tidak ada |
| `src/lib/payments/callback.ts`, `return-cookie.ts` | Baca body callback, nama dan path cookie |
| `src/components/report/use-payment-check.ts`, `PaymentStatus.tsx` | Cek ulang tiap 3 detik, berhenti setelah 20 kali, ada tombol cek lagi |
| `src/components/report/LockCard.tsx` | Tombol bayar asli dan harga |
| `src/components/report/ReportClient.tsx` | Keadaan "nunggu konfirmasi bayar" |
| `src/lib/report/public-report.ts`, `types.ts` | Tambah `price` dan `canPay` |
| `src/lib/env.ts`, `.env.example` | Variabel baru |

Sebelum menulis route handler, baca panduan di `node_modules/next/dist/docs/` (lihat `AGENTS.md`).

### 5.5 Perilaku endpoint

**`POST /api/reports/[publicId]/pay`**

| Keadaan | Respons |
|---|---|
| Laporan tidak ada atau kedaluwarsa | 404 |
| Belum `done` | 409 |
| Sudah `unlocked` | 409 |
| Masih ada order `pending` yang belum lewat | `payment_url` yang sama, tidak membuat order baru |
| Selain itu | Order `pending` yang sudah lewat ditandai `expired` dulu (kalau tidak, indeks unik menolak order baru), lalu order baru, panggil iPaymu, kembalikan `Data.Url` |
| iPaymu gagal | Order jadi `failed`, 502 dengan pesan umum |

**`POST /api/payments/ipaymu/notify`**

1. Baca body mentah, parse sesuai `Content-Type`, validasi dengan zod.
2. Cari order lewat `reference_id`. Tidak ada: jawab 200 dan catat, supaya tidak diulang terus.
3. Sudah `paid`: jawab 200.
4. Panggil `/transaction` dengan `trx_id`, jalankan aturan 5.2 dan tabel status. Semua ini sudah ada di `confirmPayment()`. Transaksi yang tidak ada (`400 transaction not found`) atau tidak cocok: jawab 200 dan catat.
5. Cek gagal karena jaringan atau database: jawab 500 supaya iPaymu mengulang.

### 5.6 Kasus pinggir

| Kasus | Penanganan |
|---|---|
| User kembali sebelum callback datang | Polling, lalu pesan "lagi dicek" dengan tombol cek ulang |
| Cookie hilang (browser lain) | `/bayar/kembali` minta user buka link laporannya. Ini alasan K4 wajib sebelum uang asli |
| Laporan dihapus saat order masih `pending`, lalu dibayar | Order `paid`, log `order.paid_orphan`, refund manual |
| User mau hapus laporan yang sudah dibayar | Teks konfirmasi hapus menyebut bahwa pembayaran tidak kembali |
| Callback tidak pernah sampai | Cocokkan manual di dashboard iPaymu. Otomatisasi tergantung S3 dan history transaction |

### 5.7 Tampilan alur dan copy

Acuan: alur bayar What Brandon Thinks (screenshot 19 Desember 2026). Yang ditiru urutannya, tampilannya tetap Buku Tulis (PRD 1.5 dan 6B).

| Langkah | Di referensi | Versi kita |
|---|---|---|
| 1. Kartu gembok | Teks gratis memudar, lalu progress "19% free", tombol bergembok, catatan sekali bayar dan nama gateway. Di bawahnya teks buram | `LockCard` sudah punya progress dan tombol, `Blocks` sudah punya teks buram. Tambah: pudar di ujung bagian gratis, ikon gembok, harga, dan nama iPaymu |
| 2. Layar peralihan | Layar polos, bar pemuatan, "One-time payment, no subscription" | Baru. Overlay layar penuh sejak tombol diklik sampai pindah ke iPaymu, tanpa garis buku tulis |
| 3. Halaman bayar | Stripe Checkout: nama merchant dan logo, nama produk bertanggal, total | Halaman iPaymu (`Data.Url`). Isinya cuma bisa kita atur lewat field di bagian 3 |
| 4. Kembali | Tidak terlihat di screenshot | `/bayar/kembali`, lalu menunggu konfirmasi (5.1) |

Catatan implementasi layar peralihan:

* Kalau user menekan tombol back dari halaman iPaymu, browser bisa memulihkan halaman lama dengan overlay masih menutup. Reset lewat event `pageshow`.
* Kalau `/pay` gagal, overlay ditutup dan pesan error muncul di kartu gembok.

Perbedaan yang disengaja: harga ditampilkan di kartu gembok (di referensi baru terlihat di halaman Stripe), dan belum ada kode promo.

Copy mengikuti [konvensi bagian 8](CODING_CONVENTIONS.md):

* Tombol: `Buka rapor lengkapnyaa`
* Catatan: `Sekali bayar Rp29.000 buat laporan iniii. Bayarnya lewat iPaymu yaaa.`
* Peralihan: `Kamuu lagi dibawa ke halaman bayarrr.` dan `Sekali bayar ajaa, bukan langganannn.`
* Menunggu: `Pembayarannya lagi dicek duluu yaaa.`
* Gagal: `Pembayarannya belum bisa dibuka nihh. Coba lagi bentar lagi yaaa.`
* Hapus laporan berbayar: `Kalo dihapus, uang kamuu ngga bisa balik yaaa.`

### 5.8 Environment

```
PAYMENT_ENABLED=false
IPAYMU_BASE_URL=https://sandbox.ipaymu.com/api/v2
IPAYMU_VA=
IPAYMU_API_KEY=
APP_BASE_URL=
PRICE_STANDARD=29000
PRICE_LARGE=59000
PRICE_LARGE_FROM_MESSAGES=10001
PAYMENT_EXPIRY_HOURS=24
IPAYMU_PAYMENT_METHOD=qris
```

`IPAYMU_PAYMENT_METHOD=qris` membuat halaman iPaymu hanya menampilkan QRIS. API hanya menerima satu nilai, jadi pilihan lain adalah `all` (semua kanal, termasuk VA). E-wallet tetap bisa membayar dengan memindai QRIS.

Semuanya hanya di server, tanpa prefix `NEXT_PUBLIC_`. `PAYMENT_ENABLED` menyalakan tombol bayar, jadi biarkan `false` sampai route `/pay` ada.

Kontrak yang sudah dipakai UI: `POST /api/reports/[publicId]/pay` sukses menjawab `{ data: { url } }`, gagal `{ error: { code, message } }`.

## 6. Urutan kerja

### Tahap 0: akun sandbox (Acho)
- [x] Daftar di https://sandbox.ipaymu.com/register
- [x] Isi `IPAYMU_VA` dan `IPAYMU_API_KEY` di `.env.local`
- [ ] Siapkan domain atau server sendiri untuk uji callback asli (tunnel diblokir iPaymu)
- [x] K1 sampai K5 diputuskan (bagian 2)

### Sudah dikerjakan tanpa kunci
- [x] `lib/payments/pricing.ts` dan `price` di laporan publik
- [x] Tanda tangan dan timestamp di `lib/payments/ipaymu.ts` (dicocokkan dengan openssl, belum dengan iPaymu)
- [x] `LockCard`, `RedirectScreen`, `use-unlock`, pudar di ujung bagian gratis (dicek di 360px dan desktop dengan data tiruan)

### Tahap 1: uji sandbox
- [x] Skrip `scripts/ipaymu-sandbox.mts`: buat pembayaran, cek transaksi
- [x] Bayar dan simulasikan callback
- [x] Isi jawaban S1 sampai S10 (bagian 4)
- [ ] Tanyakan ke iPaymu atau cek dashboard: bisakah escrow dimatikan dari sisi merchant?

### Tahap 2: inti (tanpa UI)
- [x] Migrasi `orders` dan `mark_order_paid`, lalu `pnpm db:push`
- [x] Panggilan API di `lib/payments/ipaymu.ts`, `checkout.ts`, dan `lib/supabase/orders.ts`
- [x] Test: tiap kode status, nominal tidak cocok, transaksi milik order lain, callback ganda, callback palsu
- [x] Uji langsung ke Supabase dan sandbox (19 Desember 2026): dua klik bersamaan cuma jadi satu order, transaksi palsu atau milik order lain ditolak, pembayaran asli membuka laporan, callback ulang diabaikan, kunci publik ditolak (401), order tetap ada setelah laporan dihapus

### Tahap 3: route dan UI
- [x] Tiga route dan keadaan menunggu konfirmasi (5.7)
- [x] `pnpm e2e` ditambah: callback palsu tidak membuka laporan, teks terkunci tetap tidak bocor
- [x] Uji penuh di sandbox pada layar 360px (otomatis lewat browser, 19 Desember 2026; callback dikirim sendiri ke route lokal)
- [ ] Terima callback asli dari iPaymu (perlu domain sendiri)
- [x] `lint`, `typecheck`, `test`, `build` hijau
- [x] Perbarui teks "belum ada pembayaran" di `StepConfirm`, halaman privasi (sebut iPaymu), dan README

### Tahap 4: email link rahasia
- [ ] Pilih layanan email transaksional
- [ ] Minta email saat bayar, kirim link setelah `paid`
- [ ] Tentukan berapa lama alamat email disimpan

Tahap ini butuh rencana sendiri.

### Tahap 5: produksi

Verifikasi akun ([panduan](https://docs.ipaymu.com/id/docs/verification), perkiraan 2 hari kerja):
- [ ] KTP, selfie dengan KTP, rekening bank atas nama yang sama, NPWP kalau ada
- [ ] Website sudah publik dan alur bayar bisa dites tim iPaymu
- [ ] Halaman [FAQ](https://docs.ipaymu.com/id/docs/verification/faq), [syarat dan ketentuan](https://docs.ipaymu.com/id/docs/verification/terms-and-conditions), dan [kebijakan refund](https://docs.ipaymu.com/id/docs/verification/refund-policy) sudah tayang **sebelum** mengajukan
- [ ] Baca [syarat iPaymu](https://ipaymu.com/id/terms-and-conditions/): aturan produk digital dan usaha terlarang belum dicek

Server ([validasi IP dan domain](https://docs.ipaymu.com/id/docs/ip-domain-validation)):
- [ ] **IP statis wajib**, daftarkan di https://my.ipaymu.com/ip (cocok dengan rencana VPS)
- [ ] Daftarkan domain di https://my.ipaymu.com/domain (tinjauan sampai 2 hari kerja, `localhost` ditolak)

Syarat dari proyek sendiri:
- [ ] Kajian UU PDP selesai (PRD 1.1, syarat menerima uang dari publik)
- [ ] Tahap 4 selesai
- [ ] Putuskan ulang K2 dengan angka biaya dari chat nyata
- [ ] Rotate kunci Anthropic dan Supabase
- [ ] `ALLOW_FAKE_UNLOCK=false`
- [ ] Satu transaksi asli bernominal kecil, dari bayar sampai terbuka
