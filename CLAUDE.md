# Opo Jare Liyane?

SaaS analisis chat WhatsApp untuk pasar Indonesia. User mengunggah export chat (.zip), memilih jenis hubungan, lalu persona AI membaca seluruh chat dan menulis laporan panjang penuh kutipan asli dan angka yang dihitung kode.

## Baca dulu
* `docs/PRD.md`: sumber kebenaran produk. Keputusan MVP ada di bagian 11, identitas visual di bagian 6B, Chat Wrapped di 6A, paywall di 7.4A.
* `docs/panduan-laporan.md`: aturan isi laporan (cara membaca chat, suara persona, struktur laporan, aturan kutipan, batasan). Dipakai untuk menyusun prompt persona.

## Keputusan yang sudah final (jangan diubah tanpa tanya)
* Nama: Opo Jare Liyane?, domain dan handle pendek `opojare`.
* MVP hanya 2 persona: Mas Topik (kerja, grup) dan Mbak Gendis (romantis). Persona lain tampil "segera hadir".
* Gratis: Chat Wrapped 7 layar plus laporan dengan intro dan bagian pertama terbuka. Sisanya terkunci, sekali bayar.
* Checkbox 18+ hanya saat memilih kategori Romantis.
* Tanpa akun. Akses lewat link rahasia di email. Data disimpan 1 bulan lalu dihapus otomatis.
* User wajib menandai "ini saya" dan hanya boleh mengunggah chat yang dia ikuti.
* Visual: konsep Buku Tulis / rapor (PRD 6B). Kartu bagikan pakai unsur zine.

## Aturan teknis yang tidak boleh dilanggar
* Parsing zip dan statistik Wrapped dihitung di browser. Nomor HP disamarkan sebelum apa pun dikirim ke server.
* Semua angka di laporan berasal dari kode, bukan dari LLM.
* Setiap kutipan di laporan dicek ada persis di data chat. Yang tidak cocok dibuang.
* Teks laporan yang terkunci TIDAK BOLEH dikirim ke browser. Paragraf buram diisi teks pengisi dari server.
* Teks pengisi tidak boleh memakai potongan chat yang menyebut uang, utang, atau kesehatan.
* Log tidak boleh berisi isi chat.

## Stack Fase 0 (menggantikan PRD bagian 10 untuk prototype)
Next.js (frontend, parsing di browser), route handler Next.js (API), Supabase Postgres (migrasi SQL di `supabase/migrations/`, akses hanya dari server), Anthropic API sebagai satu-satunya LLM. Tanpa Redis/BullMQ: pekerjaan latar jalan di proses Node dengan status di tabel. Pembayaran QRIS lewat iPaymu (`docs/payment-ipaymu.md`).
Konvensi kode: `docs/CODING_CONVENTIONS.md`. Cara menjalankan, hasil ukur Fase 0, dan **status progres (sudah dan belum dikerjakan)**: `README.md`. Perbarui bagian Status progres di README setiap selesai mengerjakan fitur.

## Fase sekarang: Fase 0 prototype
Lihat PRD bagian 13. Tanpa akun. Pembayaran iPaymu sedang disiapkan di sandbox dan belum menerima uang asli (syaratnya di `docs/payment-ipaymu.md` Tahap 5). Fokus: alur unggah, Chat Wrapped, pipeline laporan Mas Topik dan Mbak Gendis, dan mengukur biaya token per 1.000 pesan.

## Gaya tulisan
* Semua teks yang dirender di UI memakai bahasa kekinian, jangan baku (`tidak` jadi `ngga`, `sudah` jadi `udah`, dst), dan "typing ganteng": gandakan huruf terakhir kata yang diucapkan agak panjang (`gratiss`, `kamuu`), dan kata terakhir tiap kalimat diberi 3 huruf akhir, misalnya "kamuu pasti bakal sukaa dengan hasilnyaaa". Aturan lengkap, pengecualian, dan contoh ada di `docs/CODING_CONVENTIONS.md` bagian 8 (Copy).
* Isi laporan yang ditulis persona mengikuti prompt persona, bukan aturan di atas.
* Jangan pakai tanda hubung atau em dash di teks yang ditulis untuk user.
