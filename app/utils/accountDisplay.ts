import type { ILocalAccount } from '~/types'

export function accountAutoName(
  acc: Pick<ILocalAccount, 'firstName' | 'lastName' | 'username' | 'phoneNumber'>,
): string {
  const n = [acc.firstName, acc.lastName].filter(Boolean).join(' ').trim()
  if (n) return n
  const uname = String(acc.username || '').replace(/^@/, '').trim()
  if (uname) return `@${uname}`
  const phone = String(acc.phoneNumber || '').trim()
  if (phone) return phone.startsWith('+') ? phone : `+${phone}`
  return 'Hisob'
}

/** Foydalanuvchi bergan nom yoki avtomatik */
export function accountDisplayTitle(acc: ILocalAccount): string {
  const custom = String(acc.customName || '').trim()
  if (custom) return custom
  return accountAutoName(acc)
}

export function accountDisplayLabel(acc: ILocalAccount): string {
  return String(acc.label || '').trim()
}