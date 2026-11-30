import { isFlutterHostApp } from '~/utils/appEmbed'

/** Tizim / Yorug' / Qorong'u — faqat Flutter ilovada (profil → Sozlamalar) */
export function useFlutterTabbarTheme() {
  const { theme, setTheme } = useTheme()
  const showThemePicker = ref(false)

  const sync = () => {
    showThemePicker.value = isFlutterHostApp()
  }

  const themeSubtitle = computed(() => {
    switch (theme.value) {
      case 'light':
        return "Yorug' rejim"
      case 'dark':
        return "Qorong'u rejim"
      default:
        return 'Tizim rejimiga mos'
    }
  })

  onMounted(sync)

  return { showThemePicker, theme, setTheme, themeSubtitle }
}