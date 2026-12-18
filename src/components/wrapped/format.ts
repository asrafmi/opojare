const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatDate(ts: number): string {
  return DATE_FORMAT.format(new Date(ts))
}

export function formatDay(key: string): string {
  return DATE_FORMAT.format(new Date(`${key}T00:00:00Z`))
}

export function formatMinutes(minutes: number): string {
  if (minutes < 1) return 'kurang dari semenit'
  if (minutes < 60) return `${Math.round(minutes)} menit`
  const hours = minutes / 60
  return hours < 24 ? `${hours.toFixed(1).replace('.', ',')} jam` : `${Math.round(hours / 24)} hari`
}

export function formatNumber(n: number): string {
  return n.toLocaleString('id-ID')
}
