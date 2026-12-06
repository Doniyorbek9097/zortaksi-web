import type { IOrder } from '~/types'
import { isValidPeerUserId } from '~/utils/orderChatQuery'
import { openTelCall, resolveOrderPhone } from '~/utils/phone'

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

/** Telefon raqami bo‘lsa — tizim qo‘ng‘irovi (tel:) */
export function openOrderPhoneCall(order: IOrder): boolean {
  const phone = resolveOrderPhone(order)
  if (!phone) return false
  return openTelCall(phone)
}

export function orderTelegramCallHint(order: IOrder): string | null {
  if (resolveOrderPhone(order)) return null
  if (!canOrderTelegramCall(order)) {
    return "Mijoz uchun Telegram profili topilmadi. Avval «Xabar yozish» orqali urinib ko'ring."
  }
  return null
}