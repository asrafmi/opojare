import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'
import { Standee } from '@/components/ui/Standee'

export const metadata: Metadata = { title: 'Privasi' }

const ITEMS = [
  {
    title: 'Yang terjadi di browser kamuuu',
    body: 'Zip chat dibuka dan dibaca di browser. Statistik Chat Wrapped juga dihitung di sana. Nomor HP, nomor rekening yang panjang, dan alamat email di dalam pesan disamarin dulu sebelum ada data yang dikirimmm.',
  },
  {
    title: 'Yang dikirim ke serverrr',
    body: 'Teks pesan yang udah disamarin, nama panggilan peserta yang kamu pilih, dan pilihan kamu (jenis chat sama bahasa). Foto, video, dan audio dari zip ngga pernah diunggah yaaa.',
  },
  {
    title: 'Penyedia model AI',
    body: 'Buat nulis laporan, teks chat dikirim ke API Anthropic. Kebijakan retensi dan pemakaian data dari penyedia itu belum kami verifikasi buat versi publik. Jadi jangan unggah chat yang ngga mau kamu bagiin ke penyedia model yaaa.',
  },
  {
    title: 'Disimpen berapa lamaaa?',
    body: 'Teks chat dihapus 24 jam setelah laporan selesaiii. Laporannya disimpen 1 bulan, terus dihapus otomatiss. Log server ngga memuat isi chattt.',
  },
  {
    title: 'Tanpa akun, link itu kuncinyaaa',
    body: 'Siapa pun yang pegang link laporan bisa bukaaa. Linknya dibuat panjang dan susah ditebak, dan halamannya ngga diindeks mesin pencarii. Tombol "Hapus laporan ini" ada di setiap laporannn.',
  },
  {
    title: 'Soal pembayarannn',
    body: 'Pembayaran diproses iPaymu. Data yang kamu isi di halaman bayarnya (nama, nomor HP, email) dipegang iPaymu, ngga kami simpennn. Dari kami, iPaymu cuma nerima harga, nama produk bertanggal, sama kode order acak. Link laporan dan isi chat ngga ikut dikirimmm. Biar bisa balik ke laporan abis bayar, satu cookie di browser kamuu nyimpen link laporannya selama 24 jammm. Catatan transaksinya tetep disimpen walau laporannya dihapusss.',
  },
  {
    title: 'Soal chat orang lainnn',
    body: 'Chat berisi pesan orang lain yang ngga ikut kasih izinnn. Unggah cuma chat yang kamu ikutin, dan pikirin dulu sebelum bagiin laporannyaaa.',
  },
]

export default function PrivacyPage() {
  return (
    <main id="utama" className="mx-auto max-w-2xl px-5 py-12">
      <p className="rounded-lg border-2 border-dashed border-ink-dark p-3 text-sm text-ink-dark">
        Ini masih draf buat prototype yaaa. Kajian hukumnya (UU PDP) belum dikerjain, dan wajib kelar sebelum versi
        berbayarrr.
      </p>
      <div className="mt-6 flex items-end gap-4 border-b-2 border-rule">
        <div className="pb-4">
          <h1 className="font-serif text-3xl sm:text-4xl">Soal privasi, jujur apa adanyaaa</h1>
          <p className="mt-3 -rotate-1 font-hand text-2xl text-ink-dark">
            baca ini dulu sebelum unggah chat yaaa
          </p>
        </div>
        <Standee
          src="/landing/ojan-sasa.webp"
          width={705}
          height={681}
          sizes="(min-width: 640px) 224px, 160px"
          alt="Bang Ojan bertopi dan Kak Sasa berhijab, berdiri berdampingan sambil nunjuk ke bawah, ke isi halaman"
          className="w-32 shrink-0 sm:w-56"
        />
      </div>
      <div className="mt-8 space-y-6">
        {ITEMS.map((item) => (
          <section key={item.title}>
            <h2 className="text-xl font-bold">{item.title}</h2>
            <p className="mt-1 text-pencil-soft">{item.body}</p>
          </section>
        ))}
      </div>
      <div className="mt-10">
        <ButtonLink href="/" variant="secondary">
          Balik ke beranda yukk
        </ButtonLink>
      </div>
    </main>
  )
}
