import type { IOrder } from '~/types'
import { isValidPeerUserId } from '~/utils/orderChatQuery'
import { openTelCall, resolveOrderPhone } from '~/utils/phone'
import {
  buildTelegramPeerDeepLink,
  buildTelegramPeerHttpsUrl,
  openTelegramPeerForCall,
} from '~/utils/telegramLinks'

export type OrderCallKind = 'phone' | 'telegram'

/** Buyurtmada qanday qo‘ng‘iroq yo‘li mavjud */
export function resolveOrderCallKind(order: IOrder): OrderCallKind | null {
  if (resolveOrderPhone(order)) return 'phone'
  if (canOrderTelegramCall(order)) return 'telegram'
  return null
}

export function canOrderTelegramCall(order: IOrder): boolean {
  const username = String(order.sender?.username || '').replace(/^@/, '').trim()
  if (username) return true
  return isValidPeerUserId(order.sender?.userId)
}

/** Tugma yorlig‘i (o‘zbekcha) */
export function orderCallButtonLabel(order: IOrder): string {
  return resolveOrderCallKind(order) === 'telegram' ? "Telegram qo'ng'iroq" : 'Telefon qilish'
}

/**
 * Qo‘ng‘iroq:
 * — telefon topilsa: tizim qo‘ng‘irovi (tel:)
 * — telefon yo‘q bo‘lsa: Telegram orqali mijoz profili
 */
export function openOrderCall(order: IOrder): boolean {
  const phone = resolveOrderPhone(order)
  if (phone) return openTelCall(phone)

  return openTelegramPeerForCall({
    userId: order.sender?.userId,
    username: order.sender?.username,
  })
}

export function orderTelegramCallHint(order: IOrder): string | null {
  if (resolveOrderPhone(order)) return null
  if (!canOrderTelegramCall(order)) {
    return "Mijoz uchun telefon yoki Telegram profili topilmadi."
  }
  const deep = buildTelegramPeerDeepLink({
    userId: order.sender?.userId,
    username: order.sender?.username,
  })
  const https = buildTelegramPeerHttpsUrl({
    userId: order.sender?.userId,
    username: order.sender?.username,
  })
  if (!deep && !https) {
    return "Telegram orqali bog'lanib bo'lmadi. Avval «Xabar yozish» orqali ulanib ko'ring."
  }
  return null
}