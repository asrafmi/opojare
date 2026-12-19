import Link from 'next/link'
import { cn } from '@/lib/cn'

const VARIANTS = {
  primary: 'bg-pen text-white hover:bg-pen-dark disabled:bg-pencil-soft/40 disabled:text-white',
  secondary: 'border-2 border-pen text-pen-dark hover:bg-wash disabled:border-pencil-soft/40 disabled:text-pencil-soft',
  ghost: 'text-pen-dark underline underline-offset-4 hover:bg-wash',
  danger: 'border-2 border-ink-dark text-ink-dark hover:bg-wash',
} as const

type Variant = keyof typeof VARIANTS

// Hover: mengecil jadi 98% dan naik sedikit. Tidak berlaku saat disabled atau saat user minta gerak dikurangi.
const BASE =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-base font-semibold transition duration-150 not-disabled:hover:-translate-y-0.5 not-disabled:hover:scale-98 motion-reduce:transition-colors motion-reduce:hover:transform-none disabled:cursor-not-allowed'

interface CommonProps {
  variant?: Variant
  className?: string
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  className,
  ...props
}: CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps>) {
  return <button className={cn(BASE, VARIANTS[variant], className)} {...props} />
}

export function ButtonLink({ variant = 'primary', className, href, children }: CommonProps & { href: string }) {
  return (
    <Link href={href} className={cn(BASE, VARIANTS[variant], className)}>
      {children}
    </Link>
  )
}
