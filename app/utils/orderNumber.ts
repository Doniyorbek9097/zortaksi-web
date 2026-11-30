/** 5 xonali buyurtma raqami (ko'rinish) */
export function formatOrderNumber(value?: number | null): string {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 1) return ''
  return String(Math.floor(n)).padStart(5, '0')
}