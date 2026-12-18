# PRD: Opo Jare Liyane?

SaaS analisis chat WhatsApp untuk pasar Indonesia, dengan beberapa persona AI yang masing masing ahli di satu jenis hubungan.

Nama produk dari bahasa Jawa, artinya "apa kata yang lain?". "Yang lain" di sini adalah para persona: Mas Topik, Mbak Gendis, dan seterusnya. Jadi user datang untuk mendengar apa kata orang lain tentang chatnya.

| | |
|---|---|
| Pemilik | Acho (Asraf Muhammad Izzuddin) |
| Status | Draft v0.4, keputusan MVP dan identitas visual sudah diambil (bagian 6B dan 11), siap untuk prototype |
| Tanggal | 19 Desember 2026 |
| Referensi | What Brandon Thinks (alur 7 langkah di screenshot), panduan internal `panduan-what-topik-thinks.md` |

---

## 0. Ringkasan satu paragraf

User mengunggah export chat WhatsApp (.zip), memilih jenis hubungan, lalu sistem memilih persona yang cocok (misalnya **Mas Topik** untuk chat kerja, **Mbak Gendis** untuk percintaan) yang membaca seluruh chat dan menulis laporan panjang, lucu atau reflektif, penuh kutipan asli dan angka konkret. Laporan dikirim lewat email dan bisa dibagikan. Bedanya dengan referensi: **beberapa persona dengan kerangka analisis berbeda per bidang**, bahasa dan budaya Indonesia sebagai default, dan pembayaran lokal.

---

## 1. Kritik dulu: risiko terbesar ide ini

Urutannya dari yang paling bisa membunuh produk.

### 1.1 Privasi dan hukum (paling kritis)
* Chat yang diunggah berisi data pribadi **orang lain yang tidak pernah setuju** (pasangan, keluarga, rekan kerja). Persetujuan pengunggah tidak otomatis mewakili mereka.
* Indonesia punya UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, yang masa transisinya berakhir Oktober 2024. **[High Confidence]** soal keberadaan dan tanggal berlakunya, berdasarkan pengetahuan umum regulasi. **[Medium Confidence]** soal kewajiban spesifik yang berlaku untuk kasus "data pihak ketiga yang diunggah user" dan soal status lembaga pengawasnya. **This needs verification** oleh orang yang paham hukum sebelum launch berbayar.
* Isi chat dikirim ke penyedia LLM. Klaim "Data kamu tetap privat" harus benar secara teknis (retensi, apakah provider melatih model dari data itu, lokasi server). Kalau klaimnya tidak bisa dibuktikan, jangan dipasang.
* Chat romantis bisa memuat konten intim, kesehatan, utang, krisis mental. Ini data sensitif.

**Keputusan:** kajian UU PDP **ditunda** sampai setelah prototype. Catatan risiko: menunda kajian hukum aman untuk prototype internal, tapi **tidak aman untuk menerima pembayaran dari publik**. Kajian ini jadi syarat masuk Fase 1.

**Konsekuensi untuk produk:** retensi pendek dan otomatis, penyamaran nomor HP sebelum keluar dari browser, mode bagikan dengan redaksi, dan halaman kebijakan privasi yang jujur. Ini masuk MVP, bukan nice to have.

### 1.2 Persona bisa jadi cuma "ganti kostum"
Kalau Mas Topik dan Mbak Gendis hanya beda gaya bahasa tapi struktur analisisnya sama, user akan merasa ditipu setelah laporan kedua. **Pembeda harus ada di kerangka analisis, metrik, dan pertanyaan yang dijawab**, bukan cuma di nada. Bagian 5 PRD ini mencoba menjawabnya, tapi butuh validasi dengan chat nyata.

### 1.3 Unit economics
* Satu chat bisa puluhan ribu pesan. Laporan 3.000 sampai 6.000 kata yang benar benar membaca semua pesan butuh beberapa panggilan LLM (ringkas per bulan, lalu tulis). Biaya per laporan bisa jauh lebih besar dari harga yang mau dibayar user Indonesia.
* Estimasi kasar: 1 pesan sekitar 15 sampai 25 token, jadi 20.000 pesan sekitar 300.000 sampai 500.000 token input hanya untuk sekali baca. **[Low Confidence]**, berbasis rata rata panjang pesan WhatsApp yang belum diukur. Harga per token model terkini **needs verification**.
* Harus ada tier berdasarkan jumlah pesan, atau batas pesan yang dibaca penuh.

### 1.4 Daya beli dan kebiasaan bayar
Produk hiburan sekali pakai di Indonesia cenderung laku di harga rendah dan lewat QRIS/e-wallet. **[Medium Confidence]**, berdasarkan pola umum pasar consumer app lokal, bukan data riset. Perlu tes harga nyata (bagian 9).

### 1.5 Risiko meniru terlalu dekat
Alur dan UI di screenshot sangat khas. Menyalin layout, copy, dan struktur laporan satu banding satu membuka risiko klaim dari pemilik produk referensi dan membuat produk terlihat seperti klon. Ambil konsepnya, bangun identitas visual dan copy sendiri.

### 1.6 Kerugian nyata ke orang yang dianalisis
Laporan yang dibagikan bisa mempermalukan pihak lain (mantan, bos, saudara). Viral itu growth loop, tapi juga sumber komplain dan takedown. Perlu mode bagikan yang menyamarkan nama dan kutipan pihak lain.

---

## 2. Masalah dan peluang

* Orang Indonesia hidup di WhatsApp: grup kantor, grup keluarga, tongkrongan, pasangan. **[High Confidence]** bahwa WhatsApp adalah aplikasi pesan dominan di Indonesia; angka penetrasi persisnya **needs verification**.
* Orang suka konten yang "membaca" dirinya (tes kepribadian, Spotify Wrapped, zodiak). Laporan chat adalah versi yang jauh lebih personal karena berbasis data mereka sendiri.
* Produk sejenis yang ada umumnya berbahasa Inggris dan tidak paham konteks lokal (panggilan "Mas/Mbak/Kak", bahasa campur, budaya grup keluarga, "wkwk", stiker). **[Medium Confidence]**, berdasarkan referensi yang dilihat, belum riset kompetitor lokal secara menyeluruh.

---

## 3. Tujuan dan non tujuan

### Tujuan
1. User bisa mengunggah chat dan menerima laporan yang terasa ditulis oleh orang yang membaca semua pesan.
2. Setiap jenis hubungan dibaca oleh persona dengan kerangka analisis yang relevan.
3. Laporan cukup bagus untuk dibagikan, dan pembagian itu membawa user baru.
4. Biaya per laporan di bawah harga jual dengan margin sehat.

### Non tujuan (MVP)
* Bukan alat konseling atau terapi. Tidak memberi diagnosis.
* Bukan alat memata matai. Tidak ada fitur menganalisis chat orang lain tanpa pengunggah menjadi peserta chat itu.
* Belum mendukung platform selain WhatsApp.
* Belum ada aplikasi mobile native.

---

## 4. Target user

| Segmen | Kebutuhan | Persona utama |
|---|---|---|
| Pekerja muda 20 sampai 35 tahun di kota | Roast grup kantor, hiburan bareng tim | Mas Topik |
| Orang yang sedang pacaran, PDKT, atau baru putus | Memahami dinamika hubungan | Mbak Gendis |
| Grup tongkrongan, alumni, komunitas | Roast ramai ramai, konten untuk dibagikan | Bang Ojan |
| Sahabat dekat berdua | Nostalgia, rapor persahabatan | Kak Sasa |
| Anak yang ada di grup keluarga | Membaca dinamika keluarga dengan humor hangat | Bude Sri |

**Batas usia (diputuskan):** hanya kategori Romantis yang meminta konfirmasi, berupa satu checkbox "Saya berusia 18 tahun atau lebih" saat kategori itu dipilih. Tanpa checkbox, tombol lanjut nonaktif. Kategori lain tanpa konfirmasi usia.

Catatan kritis: checkbox adalah pernyataan sepihak, bukan verifikasi. Cukup untuk MVP, tapi tidak melindungi kalau ada laporan tentang chat romantis anak di bawah umur. Pagar tambahannya ada di prompt: kalau isi chat menunjukkan peserta masih sekolah atau di bawah umur, persona menolak menulis analisis romantis dan menampilkan pesan netral.

---

## 5. Persona (usulan, nama dan karakter masih bisa diganti)

Prinsip: **satu persona punya satu bidang, satu suara, satu kerangka analisis, dan satu set metrik khas.** Persona dipilih otomatis dari kategori di langkah 1, tapi user boleh menggantinya.

Semua persona adalah tokoh fiktif. Jangan meniru nama, wajah, atau gaya bicara figur publik nyata.

### 5.1 Mas Topik: lingkungan kerja
* **Kategori:** Work / team.
* **Suara:** "gua/kalian", gaul Jakarta, istilah kantor dan teknis, roast pedas tapi diam diam sayang. Mengikuti panduan Mode Grup yang sudah ada.
* **Pertanyaan yang dijawab:** siapa bos asli vs bos di struktur, siapa yang kerja dan siapa yang cuma "noted", proyek atau klien yang jadi saga, jam berapa grup kerja ini mengganggu hidup orang.
* **Metrik khas:** pesan di luar jam kerja dan akhir pekan, rasio "noted/siap/otw" vs pesan substantif, siapa paling sering mention dan disuruh, waktu respon ke atasan vs ke rekan.
* **Bagian laporan:** Hierarki Kekuasaan, Rapor Anggota, Saga Proyek, Kamus Kantor, Penghargaan Tahunan, Penutup.

### 5.2 Mbak Gendis: percintaan
* **Kategori:** Romantic (pasangan, gebetan, mantan, suami istri).
* **Suara:** "saya/kamu", hangat, sastrawi, jujur tanpa sensor tapi tidak mengejek, adil ke dua pihak termasuk ke pengunggah. Mengikuti panduan Mode Personal.
* **Pertanyaan yang dijawab:** peran masing masing dalam hubungan, titik balik pola, siapa yang mengejar dan siapa yang menjauh, apa yang tidak pernah dibicarakan.
* **Metrik khas:** siapa memulai percakapan, rata rata waktu balas per orang, frekuensi "sayang/maaf/capek", jam paling intim, celah diam terpanjang.
* **Bagian laporan:** Profil Dua Aktor, Dialek Rahasia, Garis Patah, Satu Kejadian Ikonik, Rapor Dinamika, Kebenaran yang Perlu Kamu Dengar.
* **Larangan khusus:** tidak menyuruh putus atau balikan, tidak mendiagnosis, tidak menjabarkan konten intim.

### 5.3 Bang Ojan: tongkrongan dan grup teman
* **Kategori:** Friends group.
* **Suara:** paling brutal dan paling banyak lelucon, bahasa tongkrongan, tapi tetap berbasis kejadian nyata.
* **Pertanyaan yang dijawab:** siapa yang selalu ngajak tapi tidak pernah datang, rencana yang tidak pernah jadi, utang kecil yang tidak lunas, siapa yang jadi bahan bully abadi.
* **Metrik khas:** jumlah rencana "kapan nih?" vs yang terealisasi (perlu deteksi), stiker dan "wkwk" per orang, siapa yang menghidupkan grup setelah hening.
* **Bagian laporan:** Struktur Sosial Tongkrongan, Rapor Anggota, Kuburan Wacana, Kamus Tongkrongan, Penghargaan.

### 5.4 Kak Sasa: sahabat berdua
* **Kategori:** Any friend.
* **Suara:** santai, lucu, sedikit sentimental, "aku/kamu".
* **Pertanyaan yang dijawab:** apa yang membuat persahabatan ini bertahan, siapa yang lebih sering hadir, inside joke yang paling tua.
* **Metrik khas:** umur persahabatan di chat, lelucon yang paling lama hidup, siapa yang curhat dan siapa yang mendengar.
* **Bagian laporan:** Asal Usul, Bahasa Rahasia, Siapa Jadi Apa, Momen Terbaik, Rapor Persahabatan.

### 5.5 Bude Sri: keluarga
* **Kategori:** Family.
* **Suara:** hangat, khas orang tua Jawa yang suka menyindir halus, humor ringan. Tidak pernah merendahkan orang tua atau anggota keluarga.
* **Pertanyaan yang dijawab:** siapa admin tak resmi keluarga, pola broadcast dan forward, siapa anak yang paling cepat membalas ibu, tradisi dan acara yang selalu dibahas.
* **Metrik khas:** jumlah pesan forward dan ucapan selamat pagi, waktu balas anak ke orang tua, jumlah "sudah makan?", emoji khas orang tua.
* **Bagian laporan:** Struktur Keluarga Sebenarnya, Rapor Anggota, Saga Keluarga, Kamus Keluarga, Penghargaan Keluarga.
* **Larangan khusus:** masalah warisan, utang, penyakit, atau konflik berat hanya disebut dengan empati, tidak jadi punchline.

### 5.6 Kategori Other
Roommate, tetangga, komunitas. Default ke Mas Topik untuk grup dan Kak Sasa untuk chat berdua, dengan pilihan ganti.

### 5.7 Persona di MVP (diputuskan)
MVP hanya **Mas Topik dan Mbak Gendis**. Bang Ojan, Kak Sasa, dan Bude Sri tampil sebagai kartu "segera hadir".

Pemetaan kategori sementara di MVP:
* Romantis: Mbak Gendis.
* Kerja, Grup teman, Keluarga, Lainnya (grup): Mas Topik, Mode Grup.
* Sahabat, Lainnya (berdua): Mas Topik, Mode Personal yang lebih santai.

Risiko: Mas Topik memegang hampir semua kategori, jadi laporan keluarga bisa terasa terlalu pedas. Prompt Mas Topik perlu aturan nada khusus untuk grup keluarga sampai Bude Sri dirilis.

Avatar dan identitas visual persona dibuat Acho sendiri memakai Gemini.

---

## 6. Alur user (MVP)

Mengadaptasi alur 7 langkah referensi, dengan perubahan yang ditandai.

1. **Pilih jenis chat.** Romantis, Grup teman, Sahabat, Keluarga, Kerja, Lainnya. Kartu menampilkan persona yang akan membaca (perubahan dari referensi). Kalau memilih Romantis, muncul checkbox 18+.
2. **Pilih sumber chat.** MVP hanya WhatsApp. Opsi lain tampil "segera hadir" atau disembunyikan.
3. **Unggah zip.** Parsing dilakukan **di browser** untuk menghitung jumlah pesan dan peserta, dan menyamarkan nomor HP sebelum upload (perubahan). Tutorial export untuk Android dan iOS.
4. **Cek peserta.** Nama grup, daftar peserta dengan jumlah dan persen pesan, fitur gabung profil (satu orang dengan dua nama atau nomor).
5. **Rapikan nama.** Ganti nama kontak atau emoji menjadi nama panggilan. Tandai "ini saya" (perubahan, penting untuk mode personal).
6. **Pilih bahasa laporan.** Default Bahasa Indonesia. Opsi Inggris. Opsi bahasa daerah ditunda.
7. **Konfirmasi dan bayar.** Email tujuan, harga sesuai jumlah pesan, persetujuan syarat dan pernyataan bahwa user adalah peserta chat. Lalu proses.
8. **Menunggu sambil menonton Chat Wrapped.** Selama laporan diproses, user melihat 7 layar statistik (bagian 6A). User boleh menutup tab, laporan tetap dikirim via email.
9. **Laporan.** Halaman web dengan tombol bagikan (mode redaksi), ide laporan lanjutan, dan ajakan mencoba persona lain.

**Usulan perubahan urutan (rekomendasi):** tampilkan Chat Wrapped **sebelum** bayar, langsung setelah langkah 5. Alasannya, semua statistiknya bisa dihitung di browser tanpa biaya LLM, jadi bisa gratis dan berfungsi sebagai bukti bahwa sistem benar benar membaca chat. Paywall dipasang di laporan persona. Risikonya: sebagian user puas dengan Wrapped saja dan tidak membayar. Ini harus dites (bagian 12).

---

## 6A. Chat Wrapped: 7 layar statistik

Mengadaptasi contoh alur referensi. Semua angka dihitung kode di browser, tanpa LLM.

| # | Layar | Isi | Catatan perbaikan untuk versi kita |
|---|---|---|---|
| 1 | Kalender hari demi hari | Heatmap satu kotak per hari, makin terang makin ramai, per tahun | Untuk chat bertahun tahun, tampilkan beberapa tahun yang bisa digeser |
| 2 | Siapa bicara, siapa memulai | Donat porsi pesan per orang, bar siapa yang memulai obrolan | Definisi "memulai" harus jelas, usulan: pesan pertama setelah jeda di atas 6 jam. Tampilkan di tooltip |
| 3 | Ritme | Median waktu balas (podium 3 besar), hari rekor, streak, diam terpanjang, distribusi per jam, persen pesan setelah jam 22 | Untuk grup besar, podium tetap 3 tapi ada daftar lengkap |
| 4 | Pesan terpanjang | Pesan terpanjang per orang beserta tanggal dan jumlah kata | **Risiko privasi tertinggi** di Wrapped, lihat catatan di bawah |
| 5 | Awal mula | Potongan pesan pertama di chat | Lewati pesan sistem dan pesan "dihapus" |
| 6 | Akhir sementara | Potongan pesan terakhir | Sama seperti layar 5 |
| 7 | Kata dan emoji khas | 5 kata dan 4 emoji teratas | **Wajib pakai stopword Bahasa Indonesia dan slang** (yang, bisa, semua, buat, kalo, gak, aja, wkwk). Di contoh referensi, 5 kata teratas semuanya kata fungsi, jadi layar ini tidak bercerita apa apa. Tambahkan kata khas per orang (TF IDF sederhana) |

Lalu tombol **"Lihat laporan"** menuju laporan persona (atau paywall).

**Catatan kritis layar 4 sampai 6:** layar ini menampilkan pesan mentah. Di contoh nyata, layar pesan terpanjang langsung menampilkan detail utang, cicilan, dan nominal uang keluarga. Kalau layar ini dijadikan kartu yang bisa dibagikan, data keuangan atau kesehatan orang lain ikut tersebar. Aturan usulan:
* Layar 4 sampai 6 **tidak** ikut dalam kartu bagikan secara default.
* Nominal uang, nomor, dan kata kunci sensitif (utang, pinjol, sakit, rumah sakit) disamarkan di versi bagikan.
* User bisa menyembunyikan satu layar sebelum membagikan.

**Bahasa:** judul layar di referensi berbahasa Inggris. Versi kita pakai Bahasa Indonesia, dan setiap layar bisa diberi satu komentar pendek dari persona yang dipilih (misal Bude Sri berkomentar soal 39 pesan di hari rekor). Komentar ini opsional karena butuh LLM, jadi hanya muncul setelah bayar atau sebagai satu baris murah dari model kecil.

---

## 6B. Identitas visual (diputuskan 19 Desember 2026)

Arah utama: **Buku Tulis** (opsi 11 di kanvas), dibuat lebih berani. Untuk kartu bagikan, pinjam unsur **Zine Fotokopi** (opsi 9). Semua opsi dan perbandingan halaman laporan ada di kanvas "Opo Jare Liyane: opsi identitas visual" (https://claude.ai/artifact/NAq9uRBbkW9obpKyK26aTL).

### Alasan
* Konsep "rapor" menyatukan seluruh produk: Wrapped jadi lembar nilai, laporan jadi rapor dengan catatan wali kelas, bagian terkunci jadi "sisa rapornya masih dilipat".
* Satu konsep cukup untuk dua persona yang nadanya berbeda: Mas Topik sebagai **wali kelas grup kantor**, Mbak Gendis sebagai **guru BK urusan hati**.
* Halaman laporan panjang tetap nyaman dibaca, dan tampilan yang rapi membuat orang lebih tenang mengunggah chat pribadi.
* Kelemahannya: dari jauh terlihat kalem. Karena itu unsur zine dipakai di kartu bagikan, tempat produk paling sering dilihat orang baru.

### Palet
| Nama | Hex | Pemakaian |
|---|---|---|
| Kertas | #FFFFFF | Latar utama |
| Garis | #DCE6F5 / #E4ECF8 | Garis buku tulis, latar gelembung chat |
| Margin | #E8A0A0 | Garis margin merah di kiri halaman |
| Pulpen biru | #2B4FB8 | Tombol utama, tautan, label kecil |
| Tinta merah | #D94A3D | Coretan persona: nilai, lingkaran, coretan koreksi |
| Pensil | #1A1A1A | Teks utama |
| Stabilo kuning | #FFE27A | Sorotan kalimat penting di laporan |
| Stabilo hijau (kartu bagikan saja) | #C6FF00 | Selotip dan sorotan di kartu Story |

### Huruf
* **Young Serif**: judul laporan, judul bab, logo teks.
* **Figtree**: isi laporan dan seluruh UI.
* **Caveat**: hanya coretan pendek persona (nilai, catatan pinggir, "katanya."). Minimal 24 px, tidak pernah untuk kalimat panjang.
* **Rubik Mono One**: hanya judul di kartu bagikan.

### Komponen khas
* **Nilai besar di judul laporan** (misal D+), dilingkari tinta merah dan sedikit miring.
* **Nilai kecil per anggota** di samping nama, di bagian rapor anggota.
* **Kutipan chat**: gelembung biru muda. Kutipan paling penting dilingkari tinta merah, bisa diberi catatan Caveat di sebelahnya.
* **Koreksi**: kata dicoret tinta merah lalu diganti tulisan tangan, untuk momen lucu.
* **Sorotan**: kalimat paling penting tiap paragraf ditebalkan dan diberi stabilo kuning.
* **Gembok**: kartu putih "sisa rapornya masih dilipat", progress "Kamu sudah baca X% gratis", tombol "Buka rapor lengkap".
* **Kartu bagikan**: latar fotokopi, selotip stabilo hijau, judul Rubik Mono One, nilai besar tinta merah.

### Aturan pemakaian
* **Mbak Gendis tidak memberi nilai huruf.** Nilai D+ untuk hubungan seseorang terasa merendahkan dan bertentangan dengan nada reflektifnya. Coretan Mbak Gendis berupa catatan pinggir dengan pensil biru, bukan tinta merah.
* **Coretan merah tidak boleh menandai hal sensitif**: utang, kesehatan, kehilangan, konflik keluarga yang berat. Bagian seperti itu ditulis polos tanpa coretan.
* Paling banyak 3 coretan per bagian supaya tetap terasa lucu, bukan berantakan.
* Kontras: tinta merah #D94A3D di atas putih hanya aman untuk teks besar (24 px ke atas). Teks kecil berwarna merah pakai versi lebih gelap. **This needs verification** dengan pengecek kontras saat implementasi.
* Garis buku tulis hanya di halaman laporan dan landing page, tidak di formulir unggah dan pembayaran, supaya alur itu terasa bersih dan aman.

### Aset yang disiapkan Acho
Avatar Mas Topik dan Mbak Gendis (dibuat dengan Gemini), ikon aplikasi, dan gambar Open Graph untuk tautan laporan.

---

## 7. Kebutuhan fungsional

### 7.1 Upload dan parsing
* F1. Menerima zip export WhatsApp Android dan iOS, dengan atau tanpa media. Media diabaikan, tidak diunggah ke server.
* F2. Parser mendukung format tanggal dan jam yang umum (24 jam, AM/PM, titik atau titik dua, urutan tanggal berbeda), pesan multi baris, pesan sistem, pesan dihapus, pesan diedit.
* F3. Parsing awal di browser; yang dikirim ke server hanya teks hasil parse yang sudah disamarkan nomornya.
* F4. Batas ukuran dan jumlah pesan per tier.

### 7.2 Identitas peserta
* F5. Gabung profil, ganti nama, tandai pengunggah.
* F6. Nomor tak tersimpan otomatis jadi "Nomor Misterius 1, 2, ..." kecuali user memberi nama.

### 7.2A Chat Wrapped
* F6a. Tujuh layar statistik pada bagian 6A, dihitung di browser, bisa diakses tanpa bayar.
* F6b. Stopword Bahasa Indonesia, Jawa, Sunda, dan slang chat, bisa diperbarui tanpa deploy ulang.
* F6c. Setiap layar bisa disembunyikan dari versi bagikan; layar 4 sampai 6 tersembunyi secara default.
* F6d. Kartu gambar per layar untuk Story atau Status.

### 7.3 Analisis
* F7. Statistik dihitung oleh kode, bukan oleh LLM: jumlah pesan, rentang tanggal, jam ramai, waktu balas, kata dan emoji khas, celah diam, siapa memulai.
* F8. Pipeline LLM bertahap: ringkas per periode menjadi catatan, lalu tulis laporan dengan kerangka persona.
* F9. Validasi kutipan: setiap kutipan di laporan dicek ada persis di data. Kutipan yang tidak cocok dibuang atau diganti.
* F10. Validasi angka: setiap angka di laporan cocok dengan hasil statistik.
* F11. Filter konten: tidak menampilkan nomor HP, rekening, OTP, alamat lengkap; tidak menjadikan identitas (agama, suku, orientasi, disabilitas, penyakit) bahan ejekan.
* F12. Deteksi tanda krisis (menyakiti diri, kekerasan). Laporan tetap dibuat tanpa meromantisasi, dengan saran bicara ke orang terpercaya atau profesional.

### 7.4 Laporan dan berbagi
* F13. Halaman laporan dengan URL tak tertebak, bisa dibuka tanpa login.
* F14. Mode bagikan dengan redaksi: nama pihak lain diganti inisial, kutipan pihak lain bisa disembunyikan.
* F15. Kartu ringkas untuk Instagram Story atau WhatsApp Status (gambar).
* F16. Pengunggah bisa menghapus laporan dan data kapan saja.

### 7.4A Laporan gratis dengan paragraf terkunci

**Pola yang terlihat di referensi (dari screenshot 19 Desember 2026):**
* Judul, kartu persona, tombol bagikan, dan sekitar 19% awal laporan terbuka penuh. Teks terakhir yang terbuka memudar ke bawah.
* Kotak gembok di tengah: progress bar "You've read 19% free", tombol "Continue reading" dengan ikon gembok, dan catatan "One-time payment for this report", pembayaran lewat Stripe.
* Setelah itu, **semua judul bagian dan subjudul tetap tajam** (nama anggota plus julukan, judul saga, judul award). Hanya badan teks dan gelembung chat yang diburamkan. Judul inilah pemancing utamanya.
* Teks di balik blur sebagian besar **teks pengisi**: kalimat dari intro dan potongan chat asli yang diacak ulang. Artinya teks laporan asli tidak dikirim ke browser.
* Di beberapa tempat ada satu dua kalimat asli dengan blur tipis yang masih bisa ditebak (misalnya awal bagian "Hening 261 Hari"). Ini tampaknya cuplikan yang sengaja dibocorkan.
* Bar "Continue reading" menempel di bawah layar selama scroll.
* Kesimpulan: judul yang tajam dan cuplikan asli berarti **referensi membuat laporan lengkap sebelum user membayar**. [Medium Confidence], disimpulkan dari tampilan, bukan dari kode mereka.

**Versi kita (usulan hybrid):**
1. Untuk user gratis, sistem membuat: intro dan bagian pertama secara penuh, plus **kerangka** sisa laporan (semua judul, subjudul, dan satu kalimat cuplikan per bagian). Kerangka jauh lebih murah dari laporan penuh, tapi cukup untuk tampilan yang sama memancingnya dengan referensi.
2. Badan teks yang terkunci diisi teks pengisi dari server: kalimat dari bagian gratis dan potongan chat netral yang diacak. Jangan pakai potongan chat yang memuat uang, utang, atau kesehatan sebagai pengisi, karena blur tipis masih bisa terbaca.
3. Setelah bayar, sistem menulis bagian bagian lengkap **mengikuti kerangka yang sudah dijanjikan**, supaya judul yang sudah dilihat user tidak berubah.
4. Komponen UI: progress "Kamu sudah baca X% gratis", tombol "Lanjut baca", bar lanjut baca yang menempel di bawah, catatan "Sekali bayar untuk laporan ini", pembayaran QRIS dan e wallet.
* F16a. Laporan gratis menampilkan judul, intro, dan bagian pertama secara utuh. Bagian berikutnya tampil sebagai paragraf buram dengan ikon gembok dan tombol buka.
* F16b. **Teks yang terkunci tidak boleh dikirim ke browser.** Paragraf buram berisi teks palsu (placeholder) yang dibuat di server. Kalau teks asli dikirim lalu diburamkan dengan CSS, siapa pun bisa membukanya lewat Inspect Element.
* F16c. Judul tiap bagian yang terkunci tetap terlihat, supaya user tahu apa yang dia lewatkan.
* F16d. Setelah bayar, halaman yang sama terbuka penuh tanpa perlu unggah ulang.

**Keputusan biaya yang masih terbuka:** apakah laporan lengkap dibuat untuk semua user gratis lalu dikunci, atau hanya bagian gratisnya dulu dan sisanya dibuat setelah bayar.
* Buat lengkap lalu kunci: buka gembok instan, tapi biaya LLM penuh juga keluar untuk user yang tidak pernah bayar. Kalau konversi 10%, 90% biaya laporan lengkap terbuang.
* Buat sebagian dulu: biaya gratis kecil, tapi setelah bayar user menunggu beberapa menit lagi.
* **Rekomendasi:** hybrid seperti di atas, yaitu bagian gratis plus kerangka dulu, sisanya setelah bayar. Dengan target konversi 10%, buka gembok instan tidak sepadan dengan biaya 9 laporan yang terbuang untuk setiap 1 laporan yang dibayar. Tampilkan progres yang jelas setelah bayar. [Medium Confidence], tergantung angka biaya per laporan yang baru diketahui di prototype.

### 7.5 Pembayaran
* F17. QRIS dan e-wallet lewat payment gateway lokal (kandidat: Midtrans atau Xendit, **needs verification** soal biaya dan syarat merchant untuk produk digital).
* F18. Harga bertingkat berdasarkan jumlah pesan.
* F19. Laporan lanjutan dan persona kedua untuk chat yang sama dengan harga lebih murah.

---

## 8. Kebutuhan non fungsional

| Area | Target MVP |
|---|---|
| Retensi (diputuskan) | Laporan dan data pendukungnya disimpan **1 bulan**, lalu dihapus otomatis. **Tanpa akun**: akses lewat link rahasia yang dikirim ke email. Usulan tambahan: teks chat mentah tetap dihapus lebih cepat (24 jam setelah laporan jadi), karena setelah itu sudah tidak dibutuhkan. Tetapi kalau laporan dibuat sebagian dulu (F16a sampai F16d), teks mentah harus disimpan sampai user bayar atau sampai 1 bulan habis. Keputusan ini ikut keputusan F16. |
| Link sebagai kunci | Karena tanpa akun, siapa pun yang memegang link bisa membuka laporan. Link harus panjang dan tak tertebak, halaman tidak diindeks mesin pencari, dan ada tombol "hapus laporan ini" di halaman serta di email. |
| Keamanan | Enkripsi saat transit dan saat disimpan, akses database terbatas, log tidak boleh berisi isi chat. |
| Provider LLM | Pilih provider dan paket yang tidak melatih model dari data API. **Needs verification** pada syarat provider yang dipilih. |
| Waktu proses | Chat kecil (< 2.000 pesan) di bawah 5 menit, chat besar di bawah 30 menit. Usulan, belum diukur. |
| Skala awal | Antrian job asinkron, bisa menahan lonjakan saat satu laporan viral. |
| Bahasa | Copy UI dan laporan dalam Bahasa Indonesia yang natural, bukan terjemahan. |

---

## 9. Model bisnis (hipotesis, semua angka perlu dites)

| Tier | Batas pesan | Harga usulan |
|---|---|---|
| Wrapped + cuplikan | Tanpa batas | Gratis. 7 layar statistik ditambah laporan dengan intro dan bagian pertama terbuka, sisanya terkunci |
| Standar | Sampai 10.000 pesan | Rp 29.000 |
| Tebal | Sampai 50.000 pesan | Rp 59.000 |
| Laporan lanjutan | Chat yang sama | Rp 15.000 |

**[Low Confidence]** pada semua harga di atas. Ini titik awal untuk tes, bukan hasil riset. Harga Tebal harus dihitung ulang setelah biaya LLM per 10.000 pesan diukur di prototype.

Karena tier gratis sekarang juga berisi cuplikan laporan, tiap user gratis tetap memakan biaya LLM untuk intro dan bagian pertama, termasuk tahap membaca seluruh chat. Biaya membaca inilah bagian terbesar, bukan biaya menulis. Batas jumlah pesan untuk user gratis, atau model lebih murah untuk tahap baca, perlu dipertimbangkan setelah biaya nyata terukur. Risiko yang tersisa ada di sisi lain: kalau Wrapped terlalu memuaskan, laporan berbayar terasa tidak perlu. Laporan persona harus jelas memberi sesuatu yang tidak bisa diberi angka: cerita, kutipan, julukan, dan kebenaran yang tidak enak didengar.

---

## 10. Arsitektur usulan

Mengikuti stack yang sudah dikuasai supaya cepat jalan.

* **Frontend:** Next.js. Parsing zip dan statistik dasar di browser (JSZip atau sejenisnya, parser di TypeScript).
* **Backend API:** NestJS atau route handler Next.js untuk MVP.
* **Antrian job:** Redis plus BullMQ. Worker terpisah untuk pipeline LLM.
* **Database:** PostgreSQL untuk user, order, metadata laporan. Teks chat disimpan sementara di storage terenkripsi dengan TTL.
* **LLM:** satu provider dulu. Tahap ringkas pakai model lebih murah, tahap tulis pakai model terbaik. Prompt per persona disimpan sebagai konfigurasi, bukan hardcode.
* **Email:** layanan transactional email untuk kirim link laporan.
* **Pembayaran:** Midtrans atau Xendit, webhook untuk mengubah status order.
* **Deploy:** Docker, satu VPS atau layanan terkelola untuk awal. Pisahkan worker supaya bisa diskalakan sendiri.

Risiko teknis utama: chat sangat besar melebihi konteks model, kutipan halusinasi, dan biaya. Validasi kutipan (F9) dan angka (F10) adalah pagar utama kualitas.

---

## 11. Keputusan (19 Desember 2026)

| # | Topik | Keputusan |
|---|---|---|
| 1 | Nama produk | **Opo Jare Liyane?** (bahasa Jawa: "apa kata yang lain?"), bentuk pendek untuk domain dan handle: **opojare** |
| 2 | Persona MVP | 2 persona: Mas Topik dan Mbak Gendis |
| 3 | Tier gratis | Ada. Wrapped plus laporan dengan sebagian paragraf terkunci |
| 4 | Usia | Checkbox 18+ hanya saat memilih kategori Romantis |
| 5 | Penyimpanan | 1 bulan, tanpa akun, akses lewat link di email |
| 6 | Pengunggah | Wajib menandai "ini saya", hanya boleh mengunggah chat yang dia ikuti |
| 7 | UU PDP | Ditunda, jadi syarat sebelum Fase 1 berbayar |
| 8 | Visual persona | Dibuat Acho dengan Gemini |
| 9 | Identitas visual | Buku Tulis (rapor) sebagai dasar, unsur Zine untuk kartu bagikan (bagian 6B) |

### Catatan kritis soal nama
* Kelebihan: unik, lokal, langsung menjelaskan konsep "banyak persona", dan mudah jadi bahan obrolan.
* Risiko 1: tidak semua orang Indonesia paham bahasa Jawa. Di luar Jawa, nama ini perlu tagline penjelas, misalnya "Apa kata mereka soal chat kamu?".
* Risiko 2: tiga kata plus tanda tanya sulit dijadikan domain dan handle media sosial. Kandidat bentuk pendek: `opojare`, `jareliyane`, `opojareliyane`. Ketersediaan domain dan handle **needs verification**.
* Risiko 3: ejaan bisa bervariasi saat orang mengetik (opo jare / apa jare / jarene). Siapkan domain alternatif kalau murah.

### Masih terbuka
1. Setuju atau tidak dengan pembuatan hybrid (bagian gratis plus kerangka dulu, lihat 7.4A).
2. Persentase gratis. Referensi sekitar 19%. Usulan awal: judul, intro, dan bagian pertama.
3. Ketersediaan domain dan handle `opojare` (**needs verification**).

---

## 12. Metrik keberhasilan

| Metrik | Kenapa penting | Target awal (hipotesis) |
|---|---|---|
| Wrapped selesai ditonton sampai layar 7 | Kualitas hook | 60% |
| Konversi Wrapped ke bayar laporan | Validasi kesediaan bayar | 10% |
| Laporan yang dibagikan | Growth loop | 30% dari laporan berbayar |
| User baru dari link bagikan | Viralitas nyata | 20% dari user baru |
| Pembelian kedua (persona atau chat lain) | Nilai jangka panjang | 15% |
| Biaya LLM per laporan vs harga | Bertahan hidup | Di bawah 30% harga jual |
| Komplain privasi atau takedown | Risiko | Mendekati nol, setiap kasus ditinjau |

Semua target **[Low Confidence]**, belum ada baseline. Tujuan prototype adalah mendapatkan angka pertamanya.

---

## 13. Rencana bertahap

### Fase 0: Prototype (1 sampai 2 minggu)
* Alur unggah di web, parsing di browser, layar cek peserta dan rapikan nama.
* Chat Wrapped 7 layar dengan stopword Indonesia.
* Pipeline laporan untuk Mas Topik dan Mbak Gendis, memakai panduan yang sudah ada.
* Tanpa pembayaran, tanpa akun. Laporan sebagai halaman web.
* **Output yang diukur:** kualitas laporan pada 5 sampai 10 chat nyata, waktu proses, biaya token per 1.000 pesan.

### Fase 1: MVP berbayar
* Pembayaran QRIS, email, retensi otomatis, mode bagikan dengan redaksi, kebijakan privasi.
* Beta tertutup 50 sampai 100 user.

### Fase 2: Ekspansi persona
* Bang Ojan, Kak Sasa, Bude Sri.
* Laporan lanjutan, kartu Instagram Story.

### Fase 3
* Sumber chat lain (Telegram, Instagram) kalau datanya mendukung.

---

## 14. Yang perlu dicek sebelum prototype dimulai

* Harga per token model LLM yang akan dipakai, untuk menghitung biaya per laporan. **Needs verification.**
* Kebijakan provider LLM soal pemakaian data API untuk pelatihan dan retensi. **Needs verification.**
* Biaya dan syarat merchant Midtrans atau Xendit untuk produk digital. **Needs verification.**
* Format export WhatsApp terbaru di Android dan iOS, karena bisa berubah antar versi. **Needs verification** dengan contoh zip nyata dari kedua platform.
