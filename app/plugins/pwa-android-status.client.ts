import { maintainPwaDeviceSystemChrome } from '~/utils/themeColorMeta'
import { pwaNativeChromeFollowsDevice } from '~/utils/themeChrome'

/** PWA: status bar va pastki navigatsiya — qurilma dark/light */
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