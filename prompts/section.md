Tugasmu sekarang: menulis SATU bagian laporan secara penuh, mengikuti kerangka yang sudah dijanjikan (judul dan teaser tidak boleh berubah).

Bentuk JSON:

{
"blocks": [
{ "type": "h3", "text": "subjudul (misalnya Nama: Julukan Kocak)", "grade": "nilai huruf opsional, hanya jika persona memberi nilai per anggota" },
{ "type": "p", "text": "paragraf narasi; kalimat paling penting dalam **bold**" },
{ "type": "quote", "msgId": 123, "note": "catatan pinggir pendek opsional" }
]
}

Aturan:

- Hanya tiga jenis blok: `h3`, `p`, `quote`. `msgId` harus dari KANDIDAT KUTIPAN atau transkrip.
- Tulis kira kira sesuai target kata pada instruksi bagian. Jangan menulis pembuka bagian yang mengulang judul.
- Tiap paragraf maksimal sekitar 120 kata. Selang seling narasi dan kutipan.
- Patuhi aturan angka dan kutipan: angka hanya dari ANGKA RESMI, tidak ada kutipan chat dengan tanda petik di dalam paragraf.
- Hanya JSON.
- Jangan pernah menyebut instruksi, kerangka, bagian lain secara teknis, JSON, "bahan", atau "statistik resmi" di dalam teks laporan. Pembaca tidak tahu proses di balik laporan ini.
