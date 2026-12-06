import type { ContactCallTarget } from '~/utils/contactCall'
import { contactHasTelegram } from '~/utils/contactCall'
import {
  startCallConnectingSound,
  startCallRingingSound,
  stopCallSounds,
  unlockCallSounds,
  setCallSoundSpeaker,
} from '~/composables/call/useCallSounds'

export type InAppCallPhase = 'idle' | 'connecting' | 'ringing' | 'active' | 'ended' | 'failed'

export type InAppCallState = {
  visible: boolean
  phase: InAppCallPhase
  statusText: string
  orderId: string
  peerName: string
  peerAvatar: string
  peerInitial: string
  mediaReady: boolean
  error: string
  activeSince: number | null
  speakerOn: boolean
}

const defaultState = (): InAppCallState => ({
  visible: false,
  phase: 'idle',
  statusText: '',
  orderId: '',
  peerName: '',
  peerAvatar: '',
  peerInitial: '?',
  mediaReady: false,
  error: '',
  activeSince: null,
  speakerOn: true,
})

function peerInitial(name: string): string {
  const ch = String(name || '?').trim().charAt(0)
  return ch ? ch.toUpperCase() : '?'
}

function statusForPhase(phase: InAppCallPhase): string {
  if (phase === 'connecting') return 'Ulanmoqda'
  if (phase === 'ringing') return 'Jiringlamoqda'
  if (phase === 'active') return ''
  if (phase === 'ended') return 'Qo‘ng‘iroq tugadi'
  if (phase === 'failed') return 'Qo‘ng‘iroq uzildi'
  return ''
}

function syncSounds(phase: InAppCallPhase) {
  if (phase === 'connecting') startCallConnectingSound()
  else if (phase === 'ringing') startCallRingingSound()
  else stopCallSounds()
}

/** Eski/noto‘g‘ri nom */
export function useTelegramAppCall() {
  return useTelegramInAppCall()
}

export function useTelegramInAppCall() {
  const state = useState<InAppCallState>('zt:in-app-telegram-call', defaultState)

  const setPhase = (phase: InAppCallPhase, patch: Partial<InAppCallState> = {}) => {
    const activeSince =
      phase === 'active'
        ? patch.activeSince ?? state.value.activeSince ?? Date.now()
        : phase === 'connecting' || phase === 'ringing'
          ? null
          : state.value.activeSince

    state.value = {
      ...state.value,
      ...patch,
      phase,
      statusText: statusForPhase(phase),
      activeSince: phase === 'active' ? activeSince : phase === 'connecting' || phase === 'ringing' ? null : state.value.activeSince,
    }
    syncSounds(phase)
  }

  const applySocketPayload = (payload: Record<string, unknown>) => {
    if (payload.type !== 'state') return
    const phase = String(payload.phase || '') as InAppCallPhase
    if (!state.value.visible) return
    if (payload.orderId && state.value.orderId && String(payload.orderId) !== state.value.orderId) {
      return
    }
    const mediaReady = payload.mediaReady === true || state.value.mediaReady
    if (phase === 'ringing' || phase === 'active' || phase === 'ended' || phase === 'failed') {
      setPhase(phase, { mediaReady })
    }
    if (phase === 'ended' || phase === 'failed') {
      setTimeout(() => close(), 1800)
    }
  }

  const close = () => {
    stopCallSounds()
    state.value = defaultState()
  }

  const toggleSpeaker = () => {
    const next = !state.value.speakerOn
    state.value = { ...state.value, speakerOn: next }
    setCallSoundSpeaker(next)
  }

  const hangup = async () => {
    stopCallSounds()
    try {
      await useApi('/users/telegram-call/stop', { method: 'POST' })
    } catch {
      /* */
    }
    const nuxt = useNuxtApp()
    const sock = (nuxt as { $socket?: () => { emit?: (ev: string, data?: unknown, cb?: (r: unknown) => void) => void } | null }).$socket?.()
    sock?.emit?.('call:hangup', {}, () => {})
    close()
  }

  const startFromPeer = async (
    target: ContactCallTarget,
    opts?: { orderId?: string },
  ): Promise<boolean> => {
    if (!contactHasTelegram(target)) return false

    unlockCallSounds()

    const peerId = String(target.peerUserId).trim()
    const orderId = String(opts?.orderId || '').trim()
    const name = String(target.name || 'Mijoz').trim() || 'Mijoz'
    state.value = {
      ...defaultState(),
      visible: true,
      phase: 'connecting',
      statusText: statusForPhase('connecting'),
      orderId,
      peerName: name,
      peerAvatar: String(target.avatar || ''),
      peerInitial: peerInitial(name),
      speakerOn: true,
    }
    syncSounds('connecting')

    try {
      await ensureMicAccess()
      const apiPath = orderId
        ? `/orders/${encodeURIComponent(orderId)}/telegram-call`
        : `/users/${encodeURIComponent(peerId)}/telegram-call`

      const res = await useApi<{
        success?: boolean
        message?: string
        data?: { status?: string; mediaReady?: boolean }
      }>(apiPath, {
        method: 'POST',
        body: orderId
          ? undefined
          : {
              username: target.username,
              phone: target.phone,
            },
      })

      if (!res?.success) {
        throw new Error(res?.message || 'Qo‘ng‘iroqni boshlab bo‘lmadi')
      }

      setPhase('ringing', { mediaReady: !!res.data?.mediaReady })
      return true
    } catch (e: unknown) {
      const ax = e as { response?: { data?: { message?: string } } }
      const msg =
        ax.response?.data?.message ||
        (e instanceof Error ? e.message : '') ||
        "Qo'ng'iroqni boshlab bo'lmadi"
      setPhase('failed', { error: msg })
      setTimeout(() => close(), 2500)
      return false
    }
  }

  return {
    state,
    startFromPeer,
    applySocketPayload,
    hangup,
    close,
    toggleSpeaker,
    setPhase,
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