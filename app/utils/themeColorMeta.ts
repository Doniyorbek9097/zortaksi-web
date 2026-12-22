import { isAndroidDevice } from '~/utils/devicePlatform'
import {
  IOS_STATUS_BAR_STYLE,
  STATUS_BAR_CHROME,
  TABBAR_CHROME,
  flutterHostOwnsNativeChrome,
  pwaNativeChromeFollowsDevice,
  type ThemeName,
} from '~/utils/themeChrome'

/** PWA status bar — ilova temasi emas, qurilma (prefers-color-scheme) */
export function deviceUiTheme(): ThemeName {
  if (!import.meta.client) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyDeviceStatusBarChrome(): void {
  if (!import.meta.client) return
  const mode = deviceUiTheme()
  scheduleThemeColorRepaint(mode, STATUS_BAR_CHROME[mode])
}

const THEME_META_ID = 'zt-theme-color-meta'
const IOS_STATUS_ID = 'zt-ios-status-meta'

const THEME_META_LIGHT_ID = 'zt-theme-color-meta-light'
const THEME_META_DARK_ID = 'zt-theme-color-meta-dark'

function upsertThemeColorMeta(id: string, color: string, media?: string): void {
  let el = document.getElementById(id) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.id = id
    el.name = 'theme-color'
    document.head.prepend(el)
  }
  if (media) el.setAttribute('media', media)
  else el.removeAttribute('media')
  el.content = color
}

export function replaceThemeColorMeta(color: string): void {
  if (!import.meta.client) return
  document.querySelectorAll('meta[name="theme-color"]').forEach((node) => {
    const id = node.id
    if (
      id !== THEME_META_ID &&
      id !== THEME_META_LIGHT_ID &&
      id !== THEME_META_DARK_ID
    ) {
      node.remove()
    }
  })
  upsertThemeColorMeta(THEME_META_ID, color)
  upsertThemeColorMeta(THEME_META_LIGHT_ID, STATUS_BAR_CHROME.light, '(prefers-color-scheme: light)')
  upsertThemeColorMeta(THEME_META_DARK_ID, STATUS_BAR_CHROME.dark, '(prefers-color-scheme: dark)')
}

function clearForeignColorSchemeMetas(): void {
  document.querySelectorAll('meta[name="color-scheme"]').forEach((node) => {
    if ((node as HTMLMetaElement).dataset.ztMeta !== '1') node.remove()
  })
}

export function replaceColorSchemeMeta(mode: ThemeName): void {
  if (!import.meta.client) return
  clearForeignColorSchemeMetas()
  const value = mode === 'light' ? 'light' : 'dark'
  let el = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"][data-zt-meta]')
  if (!el) {
    el = document.createElement('meta')
    el.name = 'color-scheme'
    el.dataset.ztMeta = '1'
    document.head.prepend(el)
  }
  el.content = value
}

export function replaceIosStatusBarMeta(mode: ThemeName): void {
  if (!import.meta.client) return
  const style = IOS_STATUS_BAR_STYLE[mode]
  let el = document.getElementById(IOS_STATUS_ID) as HTMLMetaElement | null
  if (!el) {
    document
      .querySelectorAll('meta[name="apple-mobile-web-app-status-bar-style"]')
      .forEach((node) => {
        if (node.id !== IOS_STATUS_ID) node.remove()
      })
    el = document.createElement('meta')
    el.id = IOS_STATUS_ID
    el.name = 'apple-mobile-web-app-status-bar-style'
    document.head.prepend(el)
  }
  el.content = style
}

/** PWA: status + pastki navigatsiya — `prefers-color-scheme` (ilova cookie emas) */
export function syncPwaDeviceSystemChrome(): void {
  if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return

  const mode = deviceUiTheme()
  const color = isAndroidDevice() ? TABBAR_CHROME[mode] : STATUS_BAR_CHROME[mode]
  document.documentElement.style.colorScheme = mode
  replaceThemeColorMeta(color)
  replaceColorSchemeMeta(mode)
  replaceIosStatusBarMeta(mode)
}

function expectedPwaDeviceThemeColor(): string {
  const mode = deviceUiTheme()
  return isAndroidDevice() ? TABBAR_CHROME[mode] : STATUS_BAR_CHROME[mode]
}

let pwaDeviceChromeObserver: MutationObserver | undefined

export function maintainPwaDeviceSystemChrome(): void {
  if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return

  const reconcile = () => {
    const want = expectedPwaDeviceThemeColor().toLowerCase()
    const primary =
      document.getElementById(THEME_META_ID) ??
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')
    if (!primary || primary.getAttribute('content')?.toLowerCase() !== want) {
      syncPwaDeviceSystemChrome()
    }
  }

  syncPwaDeviceSystemChrome()

  if (!pwaDeviceChromeObserver) {
    pwaDeviceChromeObserver = new MutationObserver(() => reconcile())
    pwaDeviceChromeObserver.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['content', 'name'],
    })
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        syncPwaDeviceSystemChrome()
      })
    } catch {
      /* */
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') syncPwaDeviceSystemChrome()
    })
  }
}

/** PWA tizim chrome — faqat meta tozalash (kam ishlatiladi) */
export function releasePwaNativeSystemChrome(): void {
  if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return
  for (const id of [THEME_META_ID, THEME_META_LIGHT_ID, THEME_META_DARK_ID]) {
    document.getElementById(id)?.remove()
  }
  document.querySelectorAll('meta[name="color-scheme"][data-zt-meta]').forEach((node) => {
    node.remove()
  })
  document.getElementById(IOS_STATUS_ID)?.remove()
  document.documentElement.style.colorScheme = 'light dark'
}

/** @deprecated — maintainPwaDeviceSystemChrome */
export const maintainPwaNativeChromeRelease = maintainPwaDeviceSystemChrome

export function scheduleThemeColorRepaint(
  mode: ThemeName,
  statusBarColor: string,
  _pageBg?: string,
): void {
  if (!import.meta.client) return
  if (flutterHostOwnsNativeChrome()) return
  if (pwaNativeChromeFollowsDevice()) {
    syncPwaDeviceSystemChrome()
    return
  }

  const apply = () => {
    replaceThemeColorMeta(statusBarColor)
    replaceColorSchemeMeta(mode)
    replaceIosStatusBarMeta(mode)
  }

  apply()
  requestAnimationFrame(apply)
  window.setTimeout(apply, 0)
  window.setTimeout(apply, 120)
  window.setTimeout(apply, 400)
}