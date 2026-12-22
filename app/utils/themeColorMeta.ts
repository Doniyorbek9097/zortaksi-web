import {
  IOS_STATUS_BAR_STYLE,
  STATUS_BAR_CHROME,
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

export function replaceColorSchemeMeta(mode: ThemeName): void {
  if (!import.meta.client) return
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

const MANAGED_THEME_META_IDS = [THEME_META_ID, THEME_META_LIGHT_ID, THEME_META_DARK_ID]

/** PWA: status/nav bar ranglarini ilova belgilamaydi — qurilma dark/light */
export function releasePwaNativeChromeToDevice(): void {
  if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return

  for (const id of MANAGED_THEME_META_IDS) {
    document.getElementById(id)?.remove()
  }
  document.getElementById(IOS_STATUS_ID)?.remove()
  document.querySelectorAll('meta[name="color-scheme"][data-zt-meta]').forEach((n) => n.remove())
  document.querySelectorAll('meta[name="theme-color"]').forEach((n) => n.remove())

  document.documentElement.style.colorScheme = 'light dark'
}

let pwaChromeReleaseObserver: MutationObserver | undefined

export function maintainPwaNativeChromeRelease(): void {
  if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return

  const sweep = () => {
    if (document.querySelector('meta[name="theme-color"]')) {
      document.querySelectorAll('meta[name="theme-color"]').forEach((n) => n.remove())
    }
    document.documentElement.style.colorScheme = 'light dark'
  }

  releasePwaNativeChromeToDevice()
  sweep()

  if (!pwaChromeReleaseObserver) {
    pwaChromeReleaseObserver = new MutationObserver(sweep)
    pwaChromeReleaseObserver.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['content', 'name'],
    })
    try {
      window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', () => releasePwaNativeChromeToDevice())
    } catch {
      /* */
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') releasePwaNativeChromeToDevice()
    })
  }
}

export function scheduleThemeColorRepaint(
  mode: ThemeName,
  statusBarColor: string,
  _pageBg?: string,
): void {
  if (!import.meta.client) return
  if (pwaNativeChromeFollowsDevice()) return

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