import { isFlutterWebView } from '~/utils/appEmbed'
import { STATUS_BAR_CHROME, TABBAR_CHROME, type ThemeName } from '~/utils/themeChrome'

export { TABBAR_CHROME }

type FlutterChromePayload = {
  mode?: ThemeName
  status?: string
  nav?: string
}

let flutterChromeTimer: ReturnType<typeof setTimeout> | null = null
let flutterChromePending: string | null = null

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

/** Tabbar fon rangi */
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

function buildThemeLine(payload: FlutterChromePayload): string {
  const root = document.documentElement
  const mode: ThemeName =
    payload.mode ??
    (root.dataset.ztTheme === 'dark' || root.classList.contains('dark')
      ? 'dark'
      : 'light')
  const status = payload.status ?? STATUS_BAR_CHROME[mode]
  const nav =
    payload.nav ??
    root.dataset.ztChromeNav ??
    readTabbarChromeColor() ??
    TABBAR_CHROME[mode]
  return `${mode}|${status}|${nav}`
}

function flutterCallHandler(): ((name: string, ...args: unknown[]) => void) | undefined {
  const w = window as Window & {
    flutter_inappwebview?: { callHandler: (name: string, ...args: unknown[]) => void }
  }
  return w.flutter_inappwebview?.callHandler
}

function postThemeToFlutter(line: string, force = false): void {
  const w = window as Window & { __zortaksiLastTheme?: string }
  if (!force && w.__zortaksiLastTheme === line) return
  const call = flutterCallHandler()
  if (!call) return
  try {
    call('themeChanged', line)
    w.__zortaksiLastTheme = line
  } catch {
    /* bridge hali tayyor emas */
  }
}

/** vite/nuxt theme-color Flutter detect ni chalkashtirmasligi uchun */
export function stripFlutterThemeColorMeta(): void {
  if (!import.meta.client || !isFlutterWebView()) return
  document.querySelectorAll('meta[name="theme-color"]').forEach((node) => node.remove())
}

export function refreshFlutterChromeFromDom(): void {
  if (!import.meta.client || !isFlutterWebView()) return
  const w = window as Window & { __zortaksiNotifyFlutterChrome?: () => void }
  try {
    w.__zortaksiNotifyFlutterChrome?.()
  } catch {
    /* */
  }
}

function runFlutterThemeAttempts(payload: FlutterChromePayload, force: boolean): void {
  const attempt = () => {
    if (payload.nav) {
      document.documentElement.dataset.ztChromeNav = payload.nav
    }
    const line = buildThemeLine(payload)
    if (payload.mode || force) {
      const w = window as Window & { __zortaksiLastTheme?: string }
      delete w.__zortaksiLastTheme
    }
    postThemeToFlutter(line, force || Boolean(payload.mode))
  }

  attempt()
  queueMicrotask(attempt)
  requestAnimationFrame(() => {
    attempt()
    requestAnimationFrame(attempt)
  })
  window.setTimeout(attempt, 16)
  window.setTimeout(attempt, 64)
  window.setTimeout(attempt, 150)
  window.setTimeout(attempt, 320)
  window.setTimeout(attempt, 600)
}

function scheduleFlutterBridgeRetries(payload: FlutterChromePayload, force: boolean): void {
  const delays = [0, 40, 120, 280, 520, 900]
  for (const ms of delays) {
    window.setTimeout(() => {
      if (!flutterCallHandler()) return
      runFlutterThemeAttempts(payload, force)
    }, ms)
  }
}

/** Mavzu tugmasi — sahifa almashishsiz darhol status bar */
export function pushFlutterThemeLive(mode: ThemeName): void {
  if (!import.meta.client || !isFlutterWebView()) return
  stripFlutterThemeColorMeta()
  const payload: FlutterChromePayload = {
    mode,
    status: STATUS_BAR_CHROME[mode],
    nav: TABBAR_CHROME[mode],
  }
  runFlutterThemeAttempts(payload, true)
  scheduleFlutterBridgeRetries(payload, true)
  refreshFlutterChromeFromDom()
}

export function readDomFlutterThemeMode(): ThemeName {
  if (!import.meta.client) return 'light'
  const root = document.documentElement
  return root.dataset.ztTheme === 'dark' || root.classList.contains('dark')
    ? 'dark'
    : 'light'
}

/** Flutter inject bridge — meta tozalash va qayta yuborish (APK o‘zgarmasdan) */
export function installFlutterStatusBarHooks(): void {
  if (!import.meta.client || !isFlutterWebView()) return

  const w = window as Window & {
    __zortaksiFlutterBridgeHooked?: boolean
    __zortaksiNotifyFlutterChrome?: () => void
    __zortaksiLastTheme?: string
  }

  if (w.__zortaksiFlutterBridgeHooked) return

  const hasBridge =
    typeof w.__zortaksiNotifyFlutterChrome === 'function' ||
    Boolean(flutterCallHandler())

  if (!hasBridge) return

  w.__zortaksiFlutterBridgeHooked = true

  const previous = w.__zortaksiNotifyFlutterChrome
  w.__zortaksiNotifyFlutterChrome = () => {
    stripFlutterThemeColorMeta()
    delete w.__zortaksiLastTheme
    if (typeof previous === 'function') previous()
    else pushFlutterThemeLive(readDomFlutterThemeMode())
  }

  stripFlutterThemeColorMeta()
  pushFlutterThemeLive(readDomFlutterThemeMode())
}

export function maintainFlutterThemeColorStrip(): void {
  if (!import.meta.client || !isFlutterWebView()) return
  stripFlutterThemeColorMeta()
  const obs = new MutationObserver(() => stripFlutterThemeColorMeta())
  obs.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content', 'name'] })
}

/** Flutter native status/nav — DOM temasi bilan aniq `mode|status|nav` */
export function notifyFlutterChrome(payload?: FlutterChromePayload, debounceMs = 0): void {
  if (!import.meta.client || !isFlutterWebView()) return

  const base = payload ?? {}

  if (debounceMs <= 0) {
    if (flutterChromeTimer) {
      clearTimeout(flutterChromeTimer)
      flutterChromeTimer = null
      flutterChromePending = null
    }
    runFlutterThemeAttempts(base, false)
    return
  }

  const line = buildThemeLine(base)
  flutterChromePending = line
  if (flutterChromeTimer) clearTimeout(flutterChromeTimer)
  flutterChromeTimer = setTimeout(() => {
    flutterChromeTimer = null
    const pending = flutterChromePending
    flutterChromePending = null
    if (pending) postThemeToFlutter(pending)
  }, debounceMs)
}