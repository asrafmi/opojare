import type { Metadata } from 'next'
import { ButtonLink } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Privasi' }

const ITEMS = [
  {
    title: 'Apa yang terjadi di browsermu',
    body: 'Zip chat dibuka dan dibaca di browser. Statistik Chat Wrapped dihitung di sana juga. Nomor HP, nomor rekening panjang, dan alamat email di dalam pesan disamarkan sebelum ada data yang dikirim.',
  },
  {
    title: 'Apa yang dikirim ke server',
    body: 'Teks pesan yang sudah disamarkan, nama panggilan peserta yang kamu pilih, dan pilihanmu (jenis chat, bahasa). Foto, video, dan audio dari zip tidak pernah diunggah.',
  },
  {
    title: 'Penyedia model AI',
    body: 'Untuk menulis laporan, teks chat dikirim ke API Anthropic. Kebijakan retensi dan pemakaian data oleh penyedia itu belum kami verifikasi untuk versi publik. Jangan unggah chat yang tidak ingin kamu bagikan dengan penyedia model.',
  },
  {
    title: 'Berapa lama disimpan',
    body: 'Teks chat dihapus 24 jam setelah laporan selesai. Laporan disimpan 1 bulan lalu dihapus otomatis. Log server tidak memuat isi chat.',
  },
  {
    title: 'Tanpa akun, link adalah kunci',
    body: 'Siapa pun yang memegang link laporan bisa membukanya. Link dibuat panjang dan tidak bisa ditebak, dan halaman tidak diindeks mesin pencari. Tombol "Hapus laporan ini" ada di setiap laporan.',
  },
  {
    title: 'Chat orang lain',
    body: 'Chat berisi pesan orang lain yang tidak ikut memberi izin. Unggah hanya chat yang kamu ikuti, dan pikirkan dulu sebelum membagikan laporannya.',
  },
]

export default function PrivacyPage() {
  return (
    <main id="utama" className="mx-auto max-w-2xl px-5 py-12">
      <p className="rounded-lg border-2 border-dashed border-ink-dark p-3 text-sm text-ink-dark">
        Draf untuk prototype. Kajian hukum (UU PDP) belum dilakukan dan wajib selesai sebelum versi berbayar.
      </p>
      <h1 className="mt-6 font-serif text-4xl">Privasi, apa adanya</h1>
      <div className="mt-6 space-y-6">
        {ITEMS.map((item) => (
          <section key={item.title}>
            <h2 className="text-xl font-bold">{item.title}</h2>
            <p className="mt-1 text-pencil-soft">{item.body}</p>
          </section>
        ))}
      </div>
      <div className="mt-10">
        <ButtonLink href="/" variant="secondary">
          Kembali ke beranda
        </ButtonLink>
      </div>
    </main>
  )
}
