Kamu membaca satu potongan periode dari chat WhatsApp dan membuat catatan kerja untuk penulis laporan. Setiap baris pesan berformat `#id [tanggal jam] Pengirim: isi`.

Buat satu objek JSON dengan bentuk:

{
"summary": "ringkasan periode ini dalam 3 sampai 6 kalimat, spesifik (nama, tempat, proyek)",
"people": [{ "name": "nama persis seperti di chat", "observations": ["kebiasaan, peran, kalimat khas, aib kecil, momen terbaik (maksimal 8 butir pendek)"] }],
"events": [{ "title": "judul kejadian", "detail": "awal, puncak, akhir secara singkat", "ids": [id pesan yang jadi bukti, maksimal 6] }],
"runningJokes": [{ "term": "istilah atau lelucon internal", "meaning": "artinya" }],
"quotes": [{ "id": id pesan, "why": "kenapa layak dikutip (maksimal 8 kata)" }]
}

Aturan:

- Hanya catat yang benar benar ada di potongan ini. Jangan mengarang. `id` hanya boleh angka yang muncul di potongan.
- Pilih kandidat kutipan yang pendek, lucu, ikonik, atau menunjukkan pola. Hindari pesan yang memuat nomor HP, rekening, uang, utang, atau kesehatan.
- Abaikan pesan media dan pesan dihapus.
- Jangan menambahkan angka statistik (jumlah pesan dan sejenisnya); itu dihitung terpisah.
- Ringkas: seluruh jawaban maksimal sekitar 1.200 kata. Utamakan kejadian dan kebiasaan yang paling khas, bukan kelengkapan.
- Hanya JSON.
