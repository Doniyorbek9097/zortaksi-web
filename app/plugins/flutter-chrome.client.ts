import { isFlutterWebView } from '~/utils/appEmbed'
import { isMainTabHop } from '~/utils/driverTabRoutes'
import { releaseSessionMediaCache } from '~/composables/useVoiceMedia'

/** Flutter WebView — xotira; status/nav bar tizim default (web boshqarmaydi) */
export default defineNuxtPlugin(() => {
  if (!import.meta.client || !isFlutterWebView()) return

  const router = useRouter()

  router.afterEach((to, from) => {
    if (isMainTabHop(from.path, to.path)) {
      releaseSessionMediaCache()
    }
  })
})