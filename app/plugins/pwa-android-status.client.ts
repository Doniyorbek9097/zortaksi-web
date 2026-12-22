import { releasePwaNativeChromeToDevice } from '~/utils/themeColorMeta'
import { pwaNativeChromeFollowsDevice } from '~/utils/themeChrome'

/** PWA: tizim status bar / navigatsiya — qurilma rejimi; ilova rang bermaydi */
export default defineNuxtPlugin({
  name: 'pwa-android-status',
  enforce: 'pre',
  setup() {
    if (!import.meta.client || !pwaNativeChromeFollowsDevice()) return
    releasePwaNativeChromeToDevice()
    requestAnimationFrame(() => releasePwaNativeChromeToDevice())
    window.setTimeout(() => releasePwaNativeChromeToDevice(), 0)
    window.setTimeout(() => releasePwaNativeChromeToDevice(), 300)
  },
})