/** .env / nuxt.config — standart 3 ta karta */
export function publicPaymentCardsFromConfig() {
  const config = useRuntimeConfig()
  const owner = String(config.public.paymentCardOwner || 'Doniyor Mirgiyozov').trim()
  const defaults = [
    '4067070007722601',
    '9860260115547846',
    '6262570056159900',
  ]
  const cards = [1, 2, 3]
    .map((i) => {
      const key = `paymentCard${i}` as 'paymentCard1' | 'paymentCard2' | 'paymentCard3'
      const raw = String(config.public[key] || defaults[i - 1] || '').replace(/\D/g, '')
      return raw
    })
    .filter(Boolean)
  return { cards, owner }
}