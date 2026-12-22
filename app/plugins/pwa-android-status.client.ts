import { isPwaStandalone } from '~/utils/appEmbed'
import { stripPwaNativeSystemChromeMetas } from '~/utils/themeColorMeta'

/** PWA: tizim status bar / navigatsiya — ilova `theme-color` qo‘ymaydi */
export default defineNuxtPlugin({
  name: 'pwa-native-chrome',
  enforce: 'post',
  setup() {
    if (!import.meta.client || !isPwaStandalone()) return

    const strip = () => stripPwaNativeSystemChromeMetas()

    strip()
    requestAnimationFrame(strip)
    window.setTimeout(strip, 0)
    window.setTimeout(strip, 400)

    const obs = new MutationObserver(() => {
      strip()
    })
    obs.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content', 'name'] })
  },
})