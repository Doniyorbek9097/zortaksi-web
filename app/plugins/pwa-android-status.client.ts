import { useTheme } from '~/composables/useTheme'
import { startAndroidThemeColorGuard } from '~/utils/androidStatusBar'
import { bootstrapPwaStatusBarChrome, isAndroidPwaForStatusBar } from '~/utils/pwaStatusBar'

/** Android PWA: status + pastki tizim navigatsiyasi `theme-color` bo‘yicha */
export default defineNuxtPlugin({
  name: 'pwa-android-status',
  enforce: 'post',
  setup() {
    if (!import.meta.client || !isAndroidPwaForStatusBar()) return

    bootstrapPwaStatusBarChrome()
    const { effectiveTheme } = useTheme()
    startAndroidThemeColorGuard(() => effectiveTheme.value)
  },
})