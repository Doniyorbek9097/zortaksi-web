import { maintainPwaNativeChromeRelease } from '~/utils/themeColorMeta'
import { pwaNativeChromeFollowsDevice } from '~/utils/themeChrome'

/** PWA: status bar va pastki navigatsiya — faqat qurilma dark/light */
export default defineNuxtPlugin({
  name: 'pwa-native-chrome',
  enforce: 'pre',
  setup() {
    if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return
    maintainPwaNativeChromeRelease()
    requestAnimationFrame(() => maintainPwaNativeChromeRelease())
    window.setTimeout(() => maintainPwaNativeChromeRelease(), 0)
    window.setTimeout(() => maintainPwaNativeChromeRelease(), 400)
  },
})