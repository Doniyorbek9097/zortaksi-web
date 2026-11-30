import { isFlutterHostApp } from '~/utils/appEmbed'

/** Tabbar ustidagi Tizim / Yorug' / Qorong'u — faqat Flutter ilovada */
export function useFlutterTabbarTheme() {
  const { theme, setTheme } = useTheme()
  const showThemePicker = ref(false)

  const sync = () => {
    showThemePicker.value = isFlutterHostApp()
  }

  onMounted(sync)

  return { showThemePicker, theme, setTheme }
}