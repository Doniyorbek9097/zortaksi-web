import {
  notifyFlutterChrome,
  pushFlutterThemeLive,
  readDomFlutterThemeMode,
} from '~/utils/flutterChromeBridge'
import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'
import { useTheme } from '~/composables/useTheme'

/** Flutter — status bar DOM mavzusi bilan jonli sinxron */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()
  const { effectiveTheme, theme } = useTheme()

  const syncFromDom = () => pushFlutterThemeLive(readDomFlutterThemeMode())

  watch(
    effectiveTheme,
    (mode) => pushFlutterThemeLive(mode),
    { flush: 'post' },
  )

  watch(
    theme,
    () => pushFlutterThemeLive(effectiveTheme.value),
    { flush: 'post' },
  )

  const rootObs = new MutationObserver(() => syncFromDom())
  rootObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-zt-theme', 'data-zt-chrome-nav'],
  })

  nuxtApp.hook('app:mounted', () => {
    syncFromDom()
    requestAnimationFrame(syncFromDom)
  })

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
    requestAnimationFrame(() => notifyFlutterChrome(undefined, 0))
  })

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(syncFromDom)
  })
})