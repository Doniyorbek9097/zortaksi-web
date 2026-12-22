import {
  installFlutterStatusBarHooks,
  maintainFlutterThemeColorStrip,
  notifyFlutterChrome,
  pushFlutterThemeLive,
} from '~/utils/flutterChromeBridge'
import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'
import { useTheme } from '~/composables/useTheme'

/** Flutter WebView — status bar (cheksiz DOM loop yo‘q) */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()
  const { effectiveTheme, theme } = useTheme()

  maintainFlutterThemeColorStrip()

  nuxtApp.hook('app:mounted', () => {
    installFlutterStatusBarHooks()
    pushFlutterThemeLive(effectiveTheme.value)
  })

  watch(effectiveTheme, (mode) => pushFlutterThemeLive(mode), { flush: 'post' })
  watch(theme, () => pushFlutterThemeLive(effectiveTheme.value), { flush: 'post' })

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
    requestAnimationFrame(() => notifyFlutterChrome(undefined, 0))
  })
})