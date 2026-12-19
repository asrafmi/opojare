import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink } from '@/components/ui/Button'
import { PersonaAvatar } from '@/components/ui/PersonaAvatar'
import { Standee } from '@/components/ui/Standee'
import { PERSONAS } from '@/lib/personas'

const STEPS = [
  {
    title: 'Pilih dulu chatnyaaa',
    body: 'Grup teman atau chat romantiss, bebas aja. Nanti kami pilihin persona yang paling cocok buat bacainnyaaa.',
  },
  {
    title: 'Unggah file exportnya yukkk',
    body: 'Zipnya dibuka di browser kamuu. Nomor HP disamarin dulu sebelum ada yang dikirim ke serverrr.',
  },
  { title: 'Nonton Chat Wrapped duluuu', body: 'Tujuh layar statistik chat kamuu, gratiss. Semuanya dihitung di browserrr.' },
  {
    title: 'Baca rapornyaaa',
    body: 'Persona baca seluruh chat kamu terus nulis laporan panjang yang penuh kutipan asli dan angka yang bisa dicekkk.',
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
          <p className="font-hand text-2xl text-ink-dark">apa sihh kata mereka soal chat kamuuu?</p>
          <h1 className="mt-2 font-serif text-5xl leading-tight text-pencil md:text-7xl">Opo Jare Liyane?</h1>
          <p className="mt-5 max-w-xl text-lg text-pencil-soft">
            Bahasa Jawa buat &quot;apa kata yang lain?&quot;, gituuu. Unggah chat WhatsApp kamuu, terus salah satu anggota geng disini
            bakal baca sampai habiss dan nulis rapornyaaa. Lucu, kadang nyelekit, dan selalu pakai kutipan asliii.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <ButtonLink href="/mulai">Unggah chat WhatsApp yukk</ButtonLink>
            <span className="text-sm text-pencil-soft">
              Gratiss: Chat Wrapped sama awal rapornyaaa. Tanpa akunnn.
            </span>
          </div>
          <figure className="mt-10 max-w-2xl rotate-1 rounded-card border-2 border-pen bg-paper p-2 pb-3 shadow-sm">
            <Image
              src="/landing/ngopi-bareng.jpg"
              alt="Lima persona Opo Jare Liyane lagi ngobrol sambil ngopi di teras: Bude Sri, Kak Sasa, Mas Topik, Mbak Gendis, dan Bang Ojan"
              width={1200}
              height={675}
              preload
              sizes="(min-width: 768px) 672px, 100vw"
              className="h-auto w-full rounded-lg"
            />
            <figcaption className="mt-2 px-1 font-hand text-2xl text-pen">
              geng yang bakal bacain chat kamuu, sambil ngopiii
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-b-2 border-rule">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-14 md:flex-row md:items-end md:gap-10">
          <div className="pb-2 md:order-2 md:flex-1 md:pb-14">
            <h2 className="font-serif text-3xl">Cara kerjanyaaa</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {STEPS.map((step, i) => (
                <li key={step.title} className="rounded-card border-2 border-rule bg-wash p-5">
                  <span className="font-hand text-3xl text-ink-dark">{i + 1}.</span>
                  <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
                  <p className="mt-1 text-pencil-soft">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <Standee
            src="/landing/mas-topik-nunjuk.webp"
            width={561}
            height={800}
            sizes="(min-width: 768px) 208px, 160px"
            alt="Mas Topik pakai blangkon dan kacamata hitam, jarinya nunjuk ke langkah langkah di sebelahnya"
            caption="tenangg, nanti aku yang bacain grup kamuuu"
            className="w-40 shrink-0 md:order-1 md:w-52"
          />
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pt-14 pb-14">
        <div className="flex items-end justify-between gap-4">
          <div className="pb-5">
            <h2 className="font-serif text-3xl">Siapa yang bakal baca chat kamuuu?</h2>
            <p className="mt-2 text-pencil-soft">
              Tiap persona punya bidang dan cara baca sendiri, jadi isi laporannya ikut beda, ngga cuma gaya
              ngomongnyaaa.
            </p>
            <p className="mt-3 -rotate-1 font-hand text-2xl text-ink-dark">
              kata Mbak Gendis: urusan hatii? sini, aku dengerin pelan pelannn
            </p>
          </div>
          <Standee
            src="/landing/mbak-gendis-nunjuk.webp"
            width={661}
            height={804}
            sizes="(min-width: 640px) 176px, 112px"
            alt="Mbak Gendis berkacamata, jarinya nunjuk ke arah judul di sebelah kirinya"
            className="w-28 shrink-0 sm:w-44"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.values(PERSONAS).map((p) => (
            <article key={p.id} className="rounded-card border-2 border-pen bg-paper p-5">
              <PersonaAvatar persona={p.id} size={80} />
              <h3 className="mt-3 font-serif text-2xl">{p.name}</h3>
              <p className="mt-1 text-pencil-soft">{p.tagline}</p>
              <p className="mt-3 text-sm font-semibold text-pen-dark">
                {p.id === 'mas-topik'
                  ? 'Cocok buat grup teman, entah itu tongkrongan, alumni, atau komunitasss.'
                  : 'Cocok buat chat berdua yang romantiss, entah sama pacar, gebetan, atau mantannn.'}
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
                <span className="font-semibold">{p.name}</span> ({p.role}), segera hadirrr
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y-2 border-rule bg-wash">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-12 md:flex-row md:items-end md:gap-10">
          <div className="pb-2 md:order-2 md:flex-1 md:pb-12">
            <h2 className="font-serif text-3xl">Soal privasi, jujur apa adanyaaa</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-pencil-soft">
              <li>Zipnya dibuka dan dihitung di browser kamuu. Nomor HP dan email disamarin dulu sebelum dikirimmm.</li>
              <li>
                Teks chat yang udah disamarin dikirim ke server kami dan ke penyedia model AI (Anthropic) buat ditulis
                jadi laporannn.
              </li>
              <li>
                Teks chat dihapus 24 jam setelah laporan jadiii. Laporannya disimpen 1 bulan, terus dihapus otomatisss.
              </li>
              <li>
                Tanpa akun, jadi siapa pun yang pegang link laporan bisa bukaaa. Tapi kamu bisa hapus laporannya kapan
                ajaaa.
              </li>
            </ul>
            <p className="mt-4">
              <Link href="/privasi" className="font-semibold text-pen-dark underline underline-offset-4">
                Baca selengkapnyaaa
              </Link>
            </p>
          </div>
          <Standee
            src="/landing/bude-sri-nyambut.webp"
            width={720}
            height={774}
            sizes="(min-width: 768px) 208px, 176px"
            alt="Bude Sri berkerudung batik dan berkacamata, satu tangan di dada dan satu tangan terbuka ke arah teks di sebelahnya"
            caption="sinii, Bude jelasin yang jujur aja yaaa"
            className="w-44 shrink-0 md:order-1 md:w-52"
          />
        </div>
      </section>

      <footer className="mx-auto max-w-4xl px-5 py-8 text-sm text-pencil-soft">
        Opo Jare Liyane? Masih versi prototype yaaa. Ini bukan alat konseling atau terapi, dan ngga buat mata matain
        oranggg.
      </footer>
    </main>
  )
}
