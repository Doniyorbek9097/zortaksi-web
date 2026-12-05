export type PaymentCardsPayload = {
  name?: string
  owner?: string
  cards?: string[]
  tariffName?: string
  amount?: number
}

export function parsePaymentCardsMessage(text: string): PaymentCardsPayload | null {
  const t = String(text || '')
  if (!t.includes('[[ZT_PAYMENT_CARDS]]')) return null
  try {
    const m = t.match(/\[\[ZT_PAYMENT_CARDS\]\]\s*([\s\S]*?)\s*\[\[\/ZT_PAYMENT_CARDS\]\]/)
    const data = JSON.parse((m?.[1] || '').trim())
    const cards = (Array.isArray(data.cards) ? data.cards : [])
      .map((c: unknown) => String(c || '').replace(/\D/g, ''))
      .filter(Boolean)
    return {
      name: String(data.name || '').trim(),
      owner: String(data.owner || '').trim(),
      cards,
      tariffName: String(data.tariffName || '').trim(),
      amount: Math.round(Number(data.amount) || 0) || undefined,
    }
  } catch {
    return null
  }
}

/** Ilova / chat HTML matndan to'lov usuli blokini aniqlash */
export function isPaymentMethodsHtmlText(text: string): boolean {
  const plain = String(text || '').toLowerCase()
  return (
    plain.includes("to'lov usuli") &&
    plain.includes('karta egasi') &&
    (plain.includes('💳') || plain.includes('tarif:') || plain.includes('summa:'))
  )
}