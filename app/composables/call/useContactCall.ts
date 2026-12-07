import type { ContactCallTarget, ContactCallResolveHints } from '~/utils/contactCall'
import {
  contactHasPhone,
  openContactPhoneCall,
  withResolvedCallTarget,
} from '~/utils/contactCall'

/** Telefon raqamiga to‘g‘ridan-to‘g‘ri qo‘ng‘iroq */
export function useContactCall() {
  const promptCall = (
    target: ContactCallTarget,
    opts?: {
      onError?: (msg: string) => void
      orderId?: string
      resolve?: ContactCallResolveHints
    },
  ) => {
    void opts?.orderId
    const resolved = withResolvedCallTarget(target, opts?.resolve)

    if (!contactHasPhone(resolved)) {
      opts?.onError?.("Qo'ng'iroq uchun telefon raqami kerak")
      return
    }

    if (!openContactPhoneCall(resolved)) {
      opts?.onError?.('Telefon raqami topilmadi')
    }
  }

  return { promptCall }
}