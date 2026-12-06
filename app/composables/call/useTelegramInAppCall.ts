import type { IOrder } from '~/types'
import { resolveOrderPhone } from '~/utils/phone'
import { canOrderTelegramCall } from '~/utils/orderCall'

export type InAppCallPhase = 'idle' | 'connecting' | 'ringing' | 'active' | 'ended' | 'failed'

export type InAppCallState = {
  visible: boolean
  phase: InAppCallPhase
  label: string
  orderId: string
  peerName: string
  mediaReady: boolean
  error: string
}

const defaultState = (): InAppCallState => ({
  visible: false,
  phase: 'idle',
  label: '',
  orderId: '',
  peerName: '',
  mediaReady: false,
  error: '',
})

function peerLabel(order: IOrder): string {
  const s = order.sender
  const full = [s?.firstName, s?.lastName].filter(Boolean).join(' ').trim()
  return full || s?.username || 'Mijoz'
}

function phaseLabel(phase: InAppCallPhase, mediaReady: boolean): string {
  switch (phase) {
    case 'connecting':
      return 'Telegram ulanmoqda…'
    case 'ringing':
      return mediaReady
        ? 'Qo‘ng‘iroq ketmoqda…'
        : 'Mijozga qo‘ng‘iroq yuborilmoqda…'
    case 'active':
      return 'Suhbatda'
    case 'ended':
      return 'Qo‘ng‘iroq tugadi'
    case 'failed':
      return 'Qo‘ng‘iroq uzildi'
    default:
      return ''
  }
}

/** Eski/noto‘g‘ri nom — xatolik oldini olish */
export function useTelegramAppCall() {
  return useTelegramInAppCall()
}

export function useTelegramInAppCall() {
  const state = useState<InAppCallState>('zt:in-app-telegram-call', defaultState)

  const applySocketPayload = (payload: Record<string, unknown>) => {
    if (payload.type !== 'state') return
    const phase = String(payload.phase || '') as InAppCallPhase
    if (!state.value.visible) return
  if (payload.orderId && state.value.orderId && String(payload.orderId) !== state.value.orderId) {
      return
    }
    const mediaReady = payload.mediaReady === true || state.value.mediaReady
    state.value = {
      ...state.value,
      phase: phase === 'ringing' || phase === 'active' || phase === 'ended' || phase === 'failed'
        ? phase
        : state.value.phase,
      mediaReady,
      label: phaseLabel(phase, mediaReady),
    }
    if (phase === 'ended' || phase === 'failed') {
      setTimeout(() => close(), 1800)
    }
  }

  const close = () => {
    state.value = defaultState()
  }

  const hangup = async () => {
    try {
      await useApi('/orders/telegram-call/stop', { method: 'POST' })
    } catch {
      /* */
    }
    const nuxt = useNuxtApp()
    const sock = (nuxt as { $socket?: () => { emit?: (ev: string, data?: unknown, cb?: (r: unknown) => void) => void } | null }).$socket?.()
    sock?.emit?.('call:hangup', {}, () => {})
    close()
  }

  const startFromOrder = async (order: IOrder): Promise<boolean> => {
    if (!order._id) return false
    if (resolveOrderPhone(order)) return false
    if (!canOrderTelegramCall(order)) return false

    const orderId = String(order._id)
    state.value = {
      visible: true,
      phase: 'connecting',
      label: phaseLabel('connecting', false),
      orderId,
      peerName: peerLabel(order),
      mediaReady: false,
      error: '',
    }

    try {
      await ensureMicAccess()
      const res = await useApi<{ success?: boolean; message?: string; data?: { status?: string; mediaReady?: boolean } }>(
        `/orders/${orderId}/telegram-call`,
        { method: 'POST' },
      )
      if (!res?.success) {
        throw new Error(res?.message || 'Qo‘ng‘iroqni boshlab bo‘lmadi')
      }
      state.value = {
        ...state.value,
        phase: 'ringing',
        label: phaseLabel('ringing', !!res.data?.mediaReady),
        mediaReady: !!res.data?.mediaReady,
      }
      return true
    } catch (e: unknown) {
      const ax = e as { response?: { data?: { message?: string } } }
      const msg =
        ax.response?.data?.message ||
        (e instanceof Error ? e.message : '') ||
        "Qo'ng'iroqni boshlab bo'lmadi"
      state.value = {
        ...state.value,
        phase: 'failed',
        label: phaseLabel('failed', false),
        error: msg,
      }
      setTimeout(() => close(), 2500)
      return false
    }
  }

  return {
    state,
    startFromOrder,
    applySocketPayload,
    hangup,
    close,
  }
}

async function ensureMicAccess() {
  if (!import.meta.client || !navigator.mediaDevices?.getUserMedia) return
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    stream.getTracks().forEach((t) => t.stop())
  } catch {
    throw new Error('Mikrofon ruxsati kerak — qo‘ng‘iroq uchun yoqing')
  }
}