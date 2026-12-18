import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { PERSONAS } from '@/lib/personas'

const STEPS = [
  {
    title: 'Pilih jenis chat',
    body: 'Kerja, tongkrongan, keluarga, sahabat, atau urusan hati. Persona yang cocok dipilihkan.',
  },
  {
    title: 'Unggah export WhatsApp',
    body: 'Zip dibuka di browsermu. Nomor HP disamarkan sebelum ada yang dikirim ke server.',
  },
  { title: 'Tonton Chat Wrapped', body: 'Tujuh layar statistik chatmu, gratis. Semua dihitung di browser.' },
  {
    title: 'Baca rapornya',
    body: 'Persona membaca seluruh chat dan menulis laporan panjang penuh kutipan asli dan angka yang bisa dicek.',
  },
]

const COMING_SOON = [
  { id: 'bang-ojan', name: 'Bang Ojan', role: 'Tongkrongan' },
  { id: 'kak-sasa', name: 'Kak Sasa', role: 'Sahabat berdua' },
  { id: 'bude-sri', name: 'Bude Sri', role: 'Keluarga' },
] as const

export default function HomePage() {
  return (
    <main id="utama">
      <section className="ruled margin-line">
        <div className="mx-auto max-w-4xl px-5 pt-14 pb-16 pl-12 md:pl-24">
          <p className="font-hand text-2xl text-ink-dark">apa kata mereka soal chat kamu?</p>
          <h1 className="mt-2 font-serif text-5xl leading-tight text-pencil md:text-7xl">Opo Jare Liyane?</h1>
          <p className="mt-5 max-w-xl text-lg text-pencil-soft">
            Bahasa Jawa untuk &quot;apa kata yang lain?&quot;. Unggah chat WhatsApp, lalu satu persona membacanya sampai
            habis dan menulis rapornya: lucu, kadang menohok, dan selalu pakai kutipan asli.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ButtonLink href="/mulai">Unggah chat WhatsApp</ButtonLink>
            <span className="text-sm text-pencil-soft">Gratis: Chat Wrapped dan awal rapor. Tanpa akun.</span>
          </div>
          <figure className="mt-10 max-w-2xl rotate-1 rounded-card border-2 border-pen bg-paper p-2 pb-3 shadow-sm">
            <Image
              src="/landing/ngopi-bareng.jpg"
              alt="Lima persona Opo Jare Liyane ngobrol sambil ngopi di teras: Bude Sri, Kak Sasa, Mas Topik, Mbak Gendis, dan Bang Ojan"
              width={1200}
              height={675}
              preload
              sizes="(min-width: 768px) 672px, 100vw"
              className="h-auto w-full rounded-lg"
            />
            <figcaption className="mt-2 px-1 font-hand text-2xl text-pen">
              geng yang bakal membaca chatmu, sambil ngopi
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-14">
        <h2 className="font-serif text-3xl">Cara kerjanya</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-card border-2 border-rule bg-wash p-5">
              <span className="font-hand text-3xl text-ink-dark">{i + 1}.</span>
              <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-pencil-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-14">
        <h2 className="font-serif text-3xl">Siapa yang membaca chatmu</h2>
        <p className="mt-2 text-pencil-soft">
          Tiap persona punya bidang dan cara bacanya sendiri, jadi isi laporannya ikut beda, bukan cuma gaya bicaranya.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.values(PERSONAS).map((p) => (
            <article key={p.id} className="rounded-card border-2 border-pen bg-paper p-5">
              <PersonaAvatar persona={p.id} size={80} />
              <h3 className="mt-3 font-serif text-2xl">{p.name}</h3>
              <p className="mt-1 text-pencil-soft">{p.tagline}</p>
              <p className="mt-3 text-sm font-semibold text-pen-dark">
                {p.id === 'mas-topik'
                  ? 'Cocok buat grup kantor, tongkrongan, keluarga, atau chat berdua sama sahabat.'
                  : 'Cocok buat chat berdua yang romantis, entah sama pacar, gebetan, atau mantan.'}
              </p>
            </article>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-3" aria-label="Persona yang segera hadir">
          {COMING_SOON.map((p) => (
            <li
              key={p.name}
              className="flex items-center gap-2 rounded-full border-2 border-dashed border-rule py-1.5 pr-4 pl-1.5 text-sm text-pencil-soft"
            >
              <PersonaAvatar persona={p.id} size={36} className="border-rule" />
              <span>
                <span className="font-semibold">{p.name}</span> ({p.role}), segera hadir
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t-2 border-rule bg-wash">
        <div className="mx-auto max-w-4xl px-5 py-12">
          <h2 className="font-serif text-3xl">Soal privasi, apa adanya</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-pencil-soft">
            <li>Zip dibuka dan dihitung di browsermu. Nomor HP dan email disamarkan sebelum dikirim.</li>
            <li>
              Teks chat yang sudah disamarkan dikirim ke server kami dan ke penyedia model AI (Anthropic) untuk ditulis
              jadi laporan.
            </li>
            <li>Teks chat dihapus 24 jam setelah laporan jadi. Laporan disimpan 1 bulan lalu dihapus otomatis.</li>
            <li>
              Tanpa akun: siapa pun yang memegang link laporan bisa membukanya. Kamu bisa menghapus laporan kapan saja.
            </li>
          </ul>
          <p className="mt-4">
            <Link href="/privasi" className="font-semibold text-pen-dark underline underline-offset-4">
              Baca selengkapnya
            </Link>
          </p>
        </div>
      </section>

      <footer className="mx-auto max-w-4xl px-5 py-8 text-sm text-pencil-soft">
        Opo Jare Liyane? Versi prototype. Bukan alat konseling atau terapi, dan tidak untuk memata matai.
      </footer>
    </main>
  )
}
