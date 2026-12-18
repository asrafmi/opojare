import Image from 'next/image'
import { cn } from '@/lib/cn'
import type { PersonaId } from '@/lib/types/chat'

/** Persona yang sudah aktif ditambah persona "segera hadir" (belum ada di PersonaId). */
export type AvatarId = PersonaId | 'bang-ojan' | 'kak-sasa' | 'bude-sri'

const SRC: Record<AvatarId, string> = {
  'mas-topik': '/personas/mas-topik.jpg',
  'mbak-gendis': '/personas/mbak-gendis.jpg',
  'bang-ojan': '/personas/bang-ojan.jpg',
  'kak-sasa': '/personas/kak-sasa.jpg',
  'bude-sri': '/personas/bude-sri.jpg',
}

/** Avatar bulat persona. Nama persona selalu tampil di dekatnya, jadi gambar dianggap dekoratif. */
export function PersonaAvatar({ persona, size = 56, className }: { persona: AvatarId; size?: number; className?: string }) {
  return (
    <Image
      src={SRC[persona]}
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      className={cn('shrink-0 rounded-full border-2 border-pen object-cover', className)}
      style={{ width: size, height: size }}
    />
  )
}
