import {
  installFlutterStatusBarHooks,
  maintainFlutterThemeColorStrip,
  notifyFlutterChrome,
  pushFlutterThemeLive,
  readDomFlutterThemeMode,
} from '~/utils/flutterChromeBridge'
import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'
import { useTheme } from '~/composables/useTheme'

/** Flutter WebView — status bar faqat web tomondan (mavjud APK bridge) */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()
  const { effectiveTheme, theme } = useTheme()

  maintainFlutterThemeColorStrip()

  const tryHookBridge = () => installFlutterStatusBarHooks()

  tryHookBridge()
  const hookTimer = window.setInterval(() => {
    tryHookBridge()
    if ((window as Window & { __zortaksiFlutterBridgeHooked?: boolean }).__zortaksiFlutterBridgeHooked) {
      window.clearInterval(hookTimer)
    }
  }, 80)
  window.setTimeout(() => window.clearInterval(hookTimer), 12_000)

  const syncLive = () => pushFlutterThemeLive(readDomFlutterThemeMode())

  watch(effectiveTheme, (mode) => pushFlutterThemeLive(mode), { flush: 'post' })
  watch(theme, () => pushFlutterThemeLive(effectiveTheme.value), { flush: 'post' })

  const rootObs = new MutationObserver(() => {
    tryHookBridge()
    syncLive()
  })
  rootObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-zt-theme', 'data-zt-chrome-nav'],
  })

  nuxtApp.hook('app:mounted', () => {
    tryHookBridge()
    syncLive()
    requestAnimationFrame(syncLive)
  })

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
    requestAnimationFrame(() => {
      tryHookBridge()
      notifyFlutterChrome(undefined, 0)
    })
  })

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(syncLive)
  })
})