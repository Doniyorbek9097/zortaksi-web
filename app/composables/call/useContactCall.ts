import type { ContactCallTarget } from '~/utils/contactCall'
import {
  contactHasPhone,
  contactHasTelegram,
  contactHasAnyCallOption,
  openContactPhoneCall,
} from '~/utils/contactCall'
import { useTelegramInAppCall } from '~/composables/call/useTelegramInAppCall'

type CallChoiceState = {
  open: boolean
  target: ContactCallTarget | null
  orderId?: string
}

/** Buyurtma, profil, admin — telefon/Telegram tanlovi */
export function useContactCall() {
  const choice = useState<CallChoiceState>('zt:contact-call-choice', () => ({
    open: false,
    target: null,
  }))

  const choiceHasPhone = computed(() =>
    choice.value.target ? contactHasPhone(choice.value.target) : false,
  )
  const choiceHasTelegram = computed(() =>
    choice.value.target ? contactHasTelegram(choice.value.target) : false,
  )

  /** Tanlov dialogi yoki to‘g‘ridan-to‘g‘ri qo‘ng‘iroq */
  const promptCall = (
    target: ContactCallTarget,
    opts?: { onError?: (msg: string) => void; orderId?: string },
  ) => {
    if (!contactHasAnyCallOption(target)) {
      opts?.onError?.("Qo'ng'iroq uchun telefon yoki Telegram profili kerak")
      return
    }

    const hasPhone = contactHasPhone(target)
    const hasTg = contactHasTelegram(target)

    if (hasPhone && hasTg) {
      choice.value = { open: true, target, orderId: opts?.orderId }
      return
    }

    if (hasPhone) {
      if (!openContactPhoneCall(target)) {
        opts?.onError?.('Telefon raqami topilmadi')
      }
      return
    }

    void runTelegramCallAsync(target, opts?.onError, opts?.orderId)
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

  const onChoicePhone = (onError?: (msg: string) => void) => {
    const target = choice.value.target
    choice.value = { open: false, target: null, orderId: undefined }
    if (!target) return
    if (!openContactPhoneCall(target)) {
      onError?.('Telefon raqami topilmadi')
    }
  }

  const onChoiceTelegram = (onError?: (msg: string) => void) => {
    const target = choice.value.target
    const orderId = choice.value.orderId
    choice.value = { open: false, target: null, orderId: undefined }
    if (!target) return
    void runTelegramCallAsync(target, onError, orderId)
  }

  const closeChoice = () => {
    choice.value = { open: false, target: null, orderId: undefined }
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