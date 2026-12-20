import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { isPublicId } from '@/lib/api'
import { RETURN_COOKIE } from '@/lib/payments/return-cookie'

// Tujuan balik dari iPaymu, baik habis bayar maupun batal. Ngga menentukan status apa pun.
export async function GET() {
  const publicId = (await cookies()).get(RETURN_COOKIE)?.value
  redirect(publicId && isPublicId(publicId) ? `/laporan/${publicId}?bayar=cek` : '/bayar/selesai')
}
