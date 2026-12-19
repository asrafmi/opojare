import Image from 'next/image'

type Props = {
  src: string
  width: number
  height: number
  alt: string
  /** Kalimat yang "diucapkan" tokohnya, tampil di atas gambar dengan tulisan tangan. */
  caption?: string
  /** Lebar figure, mis. 'w-40 md:w-52'. */
  className?: string
  sizes: string
}

/** Tokoh potongan transparan yang berdiri di tepi bawah section. */
export function Standee({ src, width, height, alt, caption, className = '', sizes }: Props) {
  return (
    <figure className={className}>
      {caption ? (
        <figcaption className="mb-2 -rotate-1 font-hand text-2xl leading-tight text-ink-dark">{caption}</figcaption>
      ) : null}
      <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className="block h-auto w-full" />
    </figure>
  )
}
