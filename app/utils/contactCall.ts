import type { IOrder } from '~/types'
import { isValidPeerUserId } from '~/utils/orderChatQuery'
import { normalizeTo998, openTelCall, resolveOrderPhone } from '~/utils/phone'

export type ContactCallTarget = {
  peerUserId: string
  name: string
  avatar?: string
  username?: string
  phone?: string
}

export function contactFromOrder(order: IOrder): ContactCallTarget | null {
  const peerUserId = String(order.sender?.userId || '').trim()
  if (!isValidPeerUserId(peerUserId)) return null
  const s = order.sender
  const full = [s?.firstName, s?.lastName].filter(Boolean).join(' ').trim()
  return {
    peerUserId,
    name: full || s?.username || 'Mijoz',
    avatar: s?.avatar,
    username: s?.username,
    phone: resolveOrderPhone(order) || s?.phone || undefined,
  }
}

export function resolveContactPhone(target: ContactCallTarget): string | null {
  const fromField = normalizeTo998(target.phone)
  if (fromField) return fromField
  return null
}

export function contactHasPhone(target: ContactCallTarget): boolean {
  return !!resolveContactPhone(target)
}

export function contactHasTelegram(target: ContactCallTarget): boolean {
  return isValidPeerUserId(target.peerUserId)
}

export function contactHasAnyCallOption(target: ContactCallTarget): boolean {
  return contactHasPhone(target) || contactHasTelegram(target)
}

export function openContactPhoneCall(target: ContactCallTarget): boolean {
  const phone = resolveContactPhone(target)
  if (!phone) return false
  return openTelCall(phone)
}