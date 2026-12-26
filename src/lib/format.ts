export function formatMoney(value: string | number | null | undefined, currency = 'ARS'): string {
  if (value === null || value === undefined) return '—'
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num)) return String(value)
  if (currency === 'USD') return `USD ${num.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
  return `$ ${num.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
}
