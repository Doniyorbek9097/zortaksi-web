import { maintainPwaDeviceSystemChrome } from '~/utils/themeColorMeta'
import { pwaNativeChromeFollowsDevice } from '~/utils/themeChrome'

/** PWA: tizim status/nav — default (ilova ushlamaydi) */
export default defineNuxtPlugin({
  name: 'pwa-native-chrome',
  enforce: 'pre',
  setup() {
    if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return
    maintainPwaDeviceSystemChrome()
    requestAnimationFrame(() => maintainPwaDeviceSystemChrome())
    window.setTimeout(() => maintainPwaDeviceSystemChrome(), 0)
    window.setTimeout(() => maintainPwaDeviceSystemChrome(), 400)
  },
})