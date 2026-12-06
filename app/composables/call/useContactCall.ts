import type { ContactCallTarget, ContactCallResolveHints } from '~/utils/contactCall'
import {
  contactHasPhone,
  contactHasTelegram,
  contactHasAnyCallOption,
  openContactPhoneCall,
  withResolvedCallTarget,
} from '~/utils/contactCall'
import { useTelegramInAppCall } from '~/composables/call/useTelegramInAppCall'

type CallChoiceState = {
  open: boolean
  target: ContactCallTarget | null
  orderId?: string
  showPhone: boolean
  showTelegram: boolean
}

const closedChoice = (): CallChoiceState => ({
  open: false,
  target: null,
  showPhone: false,
  showTelegram: false,
})

/** Buyurtma, profil, admin — telefon/Telegram tanlovi */
export function useContactCall() {
  const choice = useState<CallChoiceState>('zt:contact-call-choice', closedChoice)
  const choiceOnError = useState<((msg: string) => void) | null>(
    'zt:contact-call-on-error',
    () => null,
  )

  const choiceHasPhone = computed(() => {
    if (choice.value.open) return choice.value.showPhone
    const t = choice.value.target
    return t ? contactHasPhone(t) : false
  })
  const choiceHasTelegram = computed(() => {
    if (choice.value.open) return choice.value.showTelegram
    const t = choice.value.target
    return t ? contactHasTelegram(t) : false
  })

  const openChoiceDialog = (
    resolved: ContactCallTarget,
    flags: { showPhone: boolean; showTelegram: boolean },
    orderId?: string,
  ) => {
    choice.value = {
      open: true,
      target: resolved,
      orderId,
      showPhone: flags.showPhone,
      showTelegram: flags.showTelegram,
    }
  }

  /** Tanlov dialogi yoki to‘g‘ridan-to‘g‘ri qo‘ng‘iroq */
  const promptCall = (
    target: ContactCallTarget,
    opts?: {
      onError?: (msg: string) => void
      orderId?: string
      resolve?: ContactCallResolveHints
    },
  ) => {
    const resolved = withResolvedCallTarget(target, opts?.resolve)

    if (!contactHasAnyCallOption(resolved)) {
      opts?.onError?.("Qo'ng'iroq uchun telefon yoki Telegram profili kerak")
      return
    }

    const showPhone = contactHasPhone(resolved)
    const showTelegram = contactHasTelegram(resolved)

    choiceOnError.value = opts?.onError ?? null
    openChoiceDialog(resolved, { showPhone, showTelegram }, opts?.orderId)
  }

  const runTelegramCallAsync = async (
    target: ContactCallTarget,
    onError?: (msg: string) => void,
    orderId?: string,
  ) => {
    try {
      const tg = useTelegramInAppCall()
      const ok = await tg.startFromPeer(target, { orderId })
      if (!ok && tg.state.value.error) {
        onError?.(tg.state.value.error)
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Qo'ng'iroqni boshlab bo'lmadi"
      onError?.(msg)
    }
  }

  const pickOnError = (direct?: (msg: string) => void) => direct ?? choiceOnError.value ?? undefined

  const onChoicePhone = (onError?: (msg: string) => void) => {
    const snapshot = { ...choice.value }
    const report = pickOnError(onError)
    choice.value = closedChoice()
    choiceOnError.value = null
    if (!snapshot.target) return
    if (!openContactPhoneCall(snapshot.target)) {
      report?.('Telefon raqami topilmadi')
    }
  }

  const onChoiceTelegram = (onError?: (msg: string) => void) => {
    const snapshot = { ...choice.value }
    const report = pickOnError(onError)
    choice.value = closedChoice()
    choiceOnError.value = null
    if (!snapshot.target) return
    void runTelegramCallAsync(snapshot.target, report, snapshot.orderId)
  }

  const closeChoice = () => {
    choice.value = closedChoice()
    choiceOnError.value = null
  }

  return {
    choiceOpen: computed(() => choice.value.open),
    choiceHasPhone,
    choiceHasTelegram,
    promptCall,
    onChoicePhone,
    onChoiceTelegram,
    closeChoice,
  }
}