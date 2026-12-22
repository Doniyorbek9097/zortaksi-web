import { notifyFlutterChrome } from '~/utils/flutterChromeBridge'
import { applyAndroidSystemUiTheme } from '~/utils/androidStatusBar'
import { scheduleThemeColorRepaint } from '~/utils/themeColorMeta'
import { applyRootThemeBootstrap } from '~/utils/themeBoot'
import {
  STATUS_BAR_CHROME,
  TABBAR_CHROME,
  THEME_CHROME,
  htmlColorSchemeCss,
  pwaNativeChromeFollowsDevice,
  pwaSkipsInlinePageBackground,
  readDevicePrefersDark,
  type ThemeName,
  type ThemePreference,
} from '~/utils/themeChrome'
import { releasePwaNativeChromeToDevice } from '~/utils/themeColorMeta'

export type { ThemeName, ThemePreference }
export { THEME_CHROME }

type TgWebApp = {
  colorScheme?: ThemeName
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  setBottomBarColor?: (color: string) => void
}

let systemMqHooked = false

export function systemPrefersDark(): boolean {
  if (!import.meta.client) return false
  return readDevicePrefersDark()
}

/** Cookie `system` — qurilma / Telegram rejimi */
export function syncSystemPrefersDarkState(): void {
  if (!import.meta.client) return
  useState('zt-system-prefers-dark', () => readDevicePrefersDark()).value =
    readDevicePrefersDark()
}

export function resolveTheme(pref: ThemePreference, systemDark = false): ThemeName {
  if (pref === 'system') return systemDark ? 'dark' : 'light'
  return pref
}

function hookSystemColorScheme(
  systemDark: Ref<boolean>,
  onChange: () => void,
) {
  if (!import.meta.client || systemMqHooked) return
  systemMqHooked = true
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const sync = () => {
    systemDark.value = readDevicePrefersDark()
    onChange()
  }
  systemDark.value = readDevicePrefersDark()
  mq.addEventListener('change', sync)
  try {
    const tg = (window as Window & { Telegram?: { WebApp?: { onEvent?: Function } } })
      .Telegram?.WebApp
    tg?.onEvent?.('themeChanged', sync)
  } catch {
    /* */
  }
}

/** Brauzer / PWA / Telegram / Flutter — bir xil tema chrome */
export function applyBrowserChrome(value: ThemeName) {
  if (!import.meta.client) return

  const color = THEME_CHROME[value]
  const statusBarColor = STATUS_BAR_CHROME[value]
  const navColor = TABBAR_CHROME[value]
  const root = document.documentElement

  root.dataset.ztTheme = value
  root.classList.toggle('dark', value === 'dark')
  if (pwaSkipsInlinePageBackground()) {
    root.style.backgroundColor = ''
    if (document.body) document.body.style.backgroundColor = ''
  } else {
    root.style.backgroundColor = color
    if (document.body) document.body.style.backgroundColor = color
  }

  root.style.colorScheme = htmlColorSchemeCss(value)
  if (pwaNativeChromeFollowsDevice()) {
    releasePwaNativeChromeToDevice()
  } else {
    scheduleThemeColorRepaint(value, statusBarColor, color)
    applyAndroidSystemUiTheme(value)
  }

  root.dataset.ztChromeNav = navColor

  const tg = (window as Window & { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp
  try {
    tg?.setHeaderColor?.(color)
    tg?.setBackgroundColor?.(color)
    tg?.setBottomBarColor?.(color)
  } catch {
    /* */
  }

  notifyFlutterChrome(
    { mode: value, status: color, nav: TABBAR_CHROME[value] },
    0,
  )
}

let reactiveChromeBound = false
let visibilityChromeBound = false

export const useTheme = () => {
  const theme = useCookie<ThemePreference>('zt-theme', {
    default: () => 'system',
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
    sameSite: 'lax',
    watch: true,
  })

  const systemPrefersDarkState = useState('zt-system-prefers-dark', () =>
    import.meta.client ? readDevicePrefersDark() : false,
  )

  const effectiveTheme = computed<ThemeName>(() => {
    const pref = theme.value
    if (pref === 'dark' || pref === 'light') return pref
    const sysDark = import.meta.client
      ? readDevicePrefersDark()
      : systemPrefersDarkState.value
    void systemPrefersDarkState.value
    return sysDark ? 'dark' : 'light'
  })

  const syncChrome = () => {
    applyBrowserChrome(effectiveTheme.value)
  }

  const setTheme = (value: ThemePreference) => {
    theme.value = value === 'dark' || value === 'light' ? value : 'system'
    syncChrome()
  }

  const toggleTheme = () => {
    if (theme.value === 'system') {
      setTheme(effectiveTheme.value === 'dark' ? 'light' : 'dark')
      return
    }
    setTheme(effectiveTheme.value === 'dark' ? 'light' : 'dark')
  }

  const initTheme = () => {
    if (!import.meta.client) return
    syncSystemPrefersDarkState()
    applyRootThemeBootstrap(theme.value)
    hookSystemColorScheme(systemPrefersDarkState, () => {
      if (theme.value === 'system') {
        applyRootThemeBootstrap('system')
      }
      syncChrome()
    })
    if (pwaNativeChromeFollowsDevice()) releasePwaNativeChromeToDevice()
    syncChrome()
    if (!visibilityChromeBound) {
      visibilityChromeBound = true
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return
        if (theme.value === 'system') {
          systemPrefersDarkState.value = systemPrefersDark()
          applyRootThemeBootstrap('system')
        }
        syncChrome()
        if (pwaNativeChromeFollowsDevice()) releasePwaNativeChromeToDevice()
      })
    }
  }

  if (!reactiveChromeBound) {
    reactiveChromeBound = true
    watch(effectiveTheme, () => syncChrome(), { flush: 'post' })
    watch(theme, () => syncChrome())
  }

  return {
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme,
    initTheme,
    applyBrowserChrome,
    resolveTheme,
  }
}
