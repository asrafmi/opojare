// Smoke test UI di browser sungguhan. Memakai: BASE_URL=http://localhost:3100 pnpm ui-smoke
import { mkdirSync } from 'node:fs'
import process from 'node:process'
import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://localhost:3100'
mkdirSync('eval-output/shots', { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
const shot = (name: string) => page.screenshot({ path: `eval-output/shots/${name}.png`, fullPage: true })

await page.goto(base)
await shot('01-landing')
await page.getByRole('link', { name: 'Unggah chat WhatsApp yukk' }).click()
await page.getByText('Grup teman', { exact: true }).click()
await shot('02-kategori')
await page.getByRole('button', { name: 'Lanjutt' }).click()

await page.setInputFiles('#chat-file', 'fixtures/office-group.txt')
await page.getByRole('heading', { name: 'Cek pesertanya duluuu' }).waitFor()
await shot('03-peserta')
await page.getByRole('button', { name: 'Lanjutt' }).click()

await page.getByLabel('Ini akuu').first().check()
await shot('04-nama')
await page.getByRole('button', { name: 'Lanjutt' }).click()
await shot('05-bahasa')
await page.getByRole('button', { name: 'Lihat Chat Wrapped yukk' }).click()

for (let i = 1; i <= 7; i++) {
  await page.getByText(`Layar ${i} dari 7`).waitFor()
  await shot(`06-wrapped-${i}`)
  if (i < 7) await page.getByRole('button', { name: 'Berikutnyaa' }).click()
}
await page.getByRole('button', { name: 'Lihat laporannyaa' }).click()
await page.getByLabel(/Aku peserta chat/).check()
await shot('07-konfirmasi')
await page.getByRole('button', { name: 'Buat laporannyaa' }).click()
await page.waitForURL(/\/laporan\//)
await page.getByText('Rapor kamu lagi ditulis nihhh').waitFor()
await shot('08-menunggu')

await page
  .getByRole('button', { name: /Buka rapor lengkapnyaa|Lanjut bacaa/ })
  .first()
  .waitFor({ timeout: 360_000 })
await page.screenshot({
  path: 'eval-output/shots/09-laporan-atas.png',
  clip: { x: 0, y: 0, width: 390, height: 1500 },
  fullPage: true,
})
await page.locator('#buka-rapor').scrollIntoViewIfNeeded()
await page.screenshot({ path: 'eval-output/shots/09-laporan-gembok.png' })
await page.getByRole('button', { name: 'Buka rapor lengkapnyaa' }).click()
await page.locator('#buka-rapor').waitFor({ state: 'detached', timeout: 30_000 })
await page.screenshot({
  path: 'eval-output/shots/10-laporan-terbuka.png',
  clip: { x: 0, y: 2200, width: 390, height: 1400 },
  fullPage: true,
})

console.log(errors.length ? `Error di browser:\n${errors.join('\n')}` : 'Tanpa error di browser')
const url = page.url()
await page.getByRole('button', { name: 'Hapus laporan inii' }).click()
await page.getByRole('button', { name: 'Iya, hapus sekarangg' }).click()
await page.getByText('Laporannya udah dihapusss').waitFor()
console.log('Selesai, URL laporan:', url.replace(/\/laporan\/.+/, '/laporan/<dihapus>'))
await browser.close()
if (errors.length) process.exitCode = 1
