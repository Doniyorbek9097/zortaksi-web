import { notifyFlutterChrome, readTabbarChromeColor } from '~/utils/flutterChromeBridge'
import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'
import { STATUS_BAR_CHROME, TABBAR_CHROME } from '~/utils/themeChrome'
import { useTheme } from '~/composables/useTheme'

/**
 * Flutter WebView — har safar to‘liq mode|status|nav (meta theme-color ishlatilmaydi).
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()

  const syncFlutterChrome = () => {
    const { effectiveTheme } = useTheme()
    const mode = effectiveTheme.value
    notifyFlutterChrome(
      {
        mode,
        status: STATUS_BAR_CHROME[mode],
        nav: readTabbarChromeColor() ?? TABBAR_CHROME[mode],
      },
      0,
    )
  }

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
    requestAnimationFrame(syncFlutterChrome)
  })

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(syncFlutterChrome)
  })
})