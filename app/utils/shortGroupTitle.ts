/** Buyurtma kartochkasi — guruh nomidan haqiqiy ikki so'z */
export function extractGroupTitleWords(title?: string | null): string[] {
  let raw = String(title || '').trim()
  if (!raw) return []
  raw = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw) return []
  return raw.split(/\s+/).filter(w => /\p{L}|\p{N}/u.test(w))
}

export function shortGroupTitle(title?: string | null, maxWords = 2): string {
  const words = extractGroupTitleWords(title)
  if (!words.length) return ''
  if (words.length <= maxWords) return words.join(' ')
  return words.slice(0, maxWords).join(' ')
}