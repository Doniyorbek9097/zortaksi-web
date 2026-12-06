import { normalizePhoneDigits } from '~/utils/phone'

/** Telegram supergroup/kanal ID — t.me/c/... uchun */
export function normalizeTelegramChannelId(groupId?: string | null): string {
    const raw = String(groupId || '').trim().replace(/\D/g, '')
    if (!raw) return ''
    if (raw.startsWith('100') && raw.length > 10) return raw.slice(3)
    return raw
}

/** Telegram shaxsiy chat — faqat username yoki telefon */
export function buildTelegramContactUrl(input: {
    username?: string
    phone?: string
}): string {
  const uname = String(input.username || '').replace(/^@/, '').trim()
  if (uname) return `https://t.me/${uname}`

  const digits = normalizePhoneDigits(input.phone)
  if (digits) return `https://t.me/+${digits}`

  return ''
}

export type AdminTariffPaymentKind = 'driver' | 'driver_post'

export function formatAdminTariffPaymentMessage(
  tariffName: string,
  amount: number,
  kind: AdminTariffPaymentKind = 'driver',
): string {
  const name = String(tariffName || 'Tarif').trim() || 'Tarif'
  const sum = `${Math.round(Number(amount) || 0).toLocaleString('ru-RU')} so'm`
  if (kind === 'driver_post') {
    return `${name} ${sum} auto e'lon tarqatish uchun tarifni sotib olmoqchiman`
  }
  return `${name} ${sum} buyurtma olish uchun tarifni sotib olmoqchiman`
}

export function formatAdminTopupPaymentMessage(amount: number): string {
  const sum = `${Math.round(Number(amount) || 0).toLocaleString('ru-RU')} so'm`
  return `${sum} hisobni to'ldirmoqchiman`
}

/** Admin lichkasi — https://t.me/zortaksi_admin?text=... */
export function buildAdminTelegramDmUrl(
  adminUsername: string,
  text?: string
): string {
  const username = String(adminUsername || '').trim().replace(/^@/, '')
  if (!username) return ''
  const trimmed = String(text || '').trim()
  if (!trimmed) return `https://t.me/${username}`
  const params = new URLSearchParams({ text: trimmed })
  return `https://t.me/${username}?${params.toString()}`
}

/** Guruhdagi buyurtma xabarini yoki guruhni Telegramda ochish */
export function buildGroupViewUrl(input: {
    groupUsername?: string
    groupId?: string
    messageId?: number
}): string {
    const username = String(input.groupUsername || '')
        .trim()
        .replace(/^@/, '')
    const mid = Number(input.messageId || 0)
    if (username) {
        if (mid > 0) return `https://t.me/${username}/${mid}`
        return `https://t.me/${username}`
    }

    const channelId = normalizeTelegramChannelId(input.groupId)
    if (!channelId) return ''
    if (mid > 0) return `https://t.me/c/${channelId}/${mid}`
    return `https://t.me/c/${channelId}`
}

/** TMA / WebView / brauzer — tashqi Telegram havolasini ochish */
export function openTelegramExternalUrl(url: string) {
    if (!url || !import.meta.client) return

    const tg = window.Telegram?.WebApp as { openLink?: (u: string) => void } | undefined
    if (tg?.openLink) {
        tg.openLink(url)
        return
    }

    const opened = window.open(url, '_blank', 'noopener,noreferrer')
    if (!opened) window.location.assign(url)
}

function cleanTelegramUsername(username?: string | null): string {
    return String(username || '').replace(/^@/, '').trim()
}

/** Mijoz profili — Telegram ilovasida ochish (u yerda qo‘ng‘iroq qilish mumkin) */
export function buildTelegramPeerDeepLink(input: {
    userId?: string | null
    username?: string | null
}): string {
    const uname = cleanTelegramUsername(input.username)
    if (uname) return `tg://resolve?domain=${encodeURIComponent(uname)}`

    const uid = String(input.userId || '').trim()
    if (uid && uid !== '0') return `tg://user?id=${encodeURIComponent(uid)}`

    return ''
}

export function buildTelegramPeerHttpsUrl(input: {
    userId?: string | null
    username?: string | null
}): string {
    const uname = cleanTelegramUsername(input.username)
    if (uname) return `https://t.me/${encodeURIComponent(uname)}`
    return ''
}

/**
 * Telefon raqamsiz holatda — Telegram orqali mijoz bilan bog‘lanish.
 * Mini App: tg://… (openTelegramLink). Brauzer: https://t.me/username.
 */
export function openTelegramPeerForCall(input: {
    userId?: string | null
    username?: string | null
}): boolean {
    if (!import.meta.client) return false

    const deep = buildTelegramPeerDeepLink(input)
    const https = buildTelegramPeerHttpsUrl(input)
    if (!deep && !https) return false

    const webApp = window.Telegram?.WebApp as
        | { openTelegramLink?: (u: string) => void; openLink?: (u: string) => void }
        | undefined

    if (deep && webApp?.openTelegramLink) {
        webApp.openTelegramLink(deep)
        return true
    }

    if (https) {
        if (webApp?.openLink) {
            webApp.openLink(https)
            return true
        }
        openTelegramExternalUrl(https)
        return true
    }

    if (deep) {
        try {
            window.location.assign(deep)
            return true
        } catch {
            /* ignore */
        }
    }

    return false
}
