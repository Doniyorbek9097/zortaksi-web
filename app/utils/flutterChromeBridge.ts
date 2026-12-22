import { isFlutterWebView } from '~/utils/appEmbed'
import { TABBAR_CHROME, type ThemeName } from '~/utils/themeChrome'

export { TABBAR_CHROME }

type FlutterChromePayload = {
  mode?: ThemeName
  status?: string
  nav?: string
}

function rgbToHex(raw: string): string {
  const c = String(raw || '').trim().toLowerCase()
  if (!c) return ''
  if (c.startsWith('#')) {
    if (c.length === 4) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`
    return c.length >= 7 ? c.slice(0, 7) : c
  }
  const m = c.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (!m) return ''
  const h = (n: string) => {
    const v = Math.max(0, Math.min(255, parseInt(n, 10)))
    const s = v.toString(16)
    return s.length === 1 ? `0${s}` : s
  }
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`
}

/** Tabbar fon rangi — Flutter `detect()` uchun */
export function readTabbarChromeColor(): string | undefined {
  if (!import.meta.client) return undefined
  const el = document.querySelector('.driver-tabbar, .admin-tabbar')
  if (!el) return undefined
  try {
    const hex = rgbToHex(getComputedStyle(el).backgroundColor)
    return hex || undefined
  } catch {
    return undefined
  }
}

/**
 * Flutter host status barni o‘zi boshqaradi.
 * Web faqat DOM (class, data-zt-theme, ztChromeNav) yangilaydi;
 * Flutter ichidagi observer `detect()` orqali sinxronlaydi.
 */
export function refreshFlutterChromeFromDom(): void {
  if (!import.meta.client || !isFlutterWebView()) return

  const w = window as Window & {
    __zortaksiNotifyFlutterChrome?: () => void
  }
  try {
    w.__zortaksiNotifyFlutterChrome?.()
  } catch {
    /* */
  }
}

/** @deprecated — refreshFlutterChromeFromDom; callHandler orqali rang yuborilmaydi */
export function notifyFlutterChrome(payload?: FlutterChromePayload, _debounceMs = 0) {
  if (!import.meta.client || !isFlutterWebView()) return

  if (payload?.nav) {
    document.documentElement.dataset.ztChromeNav = payload.nav
  }

  refreshFlutterChromeFromDom()
}