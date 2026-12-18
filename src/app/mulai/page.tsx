import type { Metadata } from 'next'
import { Wizard } from '@/components/wizard/Wizard'

export const metadata: Metadata = { title: 'Mulai' }

export default function StartPage() {
  return <Wizard />
}
