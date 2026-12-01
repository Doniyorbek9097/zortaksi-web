/** Buyurtma kartochkasi — guruh nomidan ikki so'z */
export function shortGroupTitle(title?: string | null, maxWords = 2): string {
  const raw = String(title || '')
    .trim()
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim()
  if (!raw) return ''
  const words = raw.split(/\s+/).filter(Boolean)
  if (words.length <= maxWords) return words.join(' ')
  return words.slice(0, maxWords).join(' ')
}