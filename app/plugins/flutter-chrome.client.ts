import { notifyFlutterChrome } from '~/utils/flutterChromeBridge'
import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'

/** Flutter — xotira; status bar hostda (DOM dan sinxron) */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
    requestAnimationFrame(() => notifyFlutterChrome(undefined, 0))
  })

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(() => notifyFlutterChrome(undefined, 0))
  })
})