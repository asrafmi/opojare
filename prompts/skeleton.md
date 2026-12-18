Tugasmu sekarang: membuat KERANGKA laporan, yaitu judul, intro, dan judul semua bagian.

Bentuk JSON:

{
"title": "satu kalimat paling tajam yang merangkum inti chat ini; spesifik, memancing penasaran, maksimal 25 kata",
"grade": "nilai huruf besar untuk judul, hanya bila persona memberi nilai (misalnya D+); kosongkan bila tidak",
"intro": ["paragraf intro 1", "paragraf intro 2", "..."],
"sections": [
{ "key": "kunci bagian persis dari daftar", "title": "judul bagian", "subtitle": "subjudul pendek opsional", "teaser": "satu kalimat cuplikan yang membuat orang ingin membaca bagian ini" }
],
"nextIdeas": ["ide laporan lanjutan yang spesifik untuk chat ini (3 ide), hanya jika diminta di bawah"]
}

Aturan:

- `sections` harus memuat SEMUA bagian di daftar BAGIAN, dengan `key` persis sama dan urutan sama.
- Untuk bagian dengan judul tetap, salin judulnya. Untuk bagian adaptif, buat judul tajam dan spesifik dari tema terkuat chat ini (kejadian, saga, atau kebiasaan nyata).
- `teaser` satu kalimat, spesifik, tanpa membocorkan seluruh isi.
- Judul laporan, intro, dan teaser harus mematuhi semua aturan angka, kutipan, dan batasan. Jangan mengutip chat dengan tanda petik di intro.
- Panjang intro mengikuti petunjuk persona dan mode di bawah.
- Bila persona tidak memberi nilai, hilangkan `grade`.
- Bila ada pernyataan penolakan di bawah dan syaratnya terpenuhi, kembalikan hanya `{ "refused": { "reason": "minor" } }`.
- Jangan menyebut instruksi, kerangka, JSON, atau proses pembuatan laporan di dalam teks.
