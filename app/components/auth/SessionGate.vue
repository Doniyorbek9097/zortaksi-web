<template>
  <div
    v-if="!ready"
    class="session-gate fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-colors"
    :class="[
      inPwa ? 'bg-transparent' : '',
      isDark ? 'text-white' : 'text-slate-900',
    ]"
    :style="inPwa ? undefined : { backgroundColor: gateBackground }"
  >
    <div
      class="pointer-events-none absolute inset-0"
      :style="gateGlowStyle"
    />
    <div class="relative flex flex-col items-center gap-5 px-6">
      <div class="relative w-16 h-16">
        <div
          class="absolute inset-0 rounded-2xl animate-ping motion-reduce:animate-none"
          :class="isDark ? 'bg-sky-400/20' : 'bg-sky-500/25'"
          aria-hidden="true"
        />
        <div
          class="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-xl ring-1"
          :class="isDark
            ? 'shadow-sky-500/15 ring-white/10'
            : 'shadow-sky-500/25 ring-white/20'"
        >
          <font-awesome-icon icon="fa-solid fa-car" class="text-white text-2xl" />
        </div>
      </div>
      <div class="flex flex-col items-center gap-3">
        <p
          class="text-sm font-black tracking-wide"
          :class="isDark ? 'text-white' : 'text-slate-800'"
        >
          ZorTaksi
        </p>
        <div class="flex items-center gap-1.5" aria-label="Yuklanmoqda">
          <span
            v-for="i in 3"
            :key="i"
            class="w-2 h-2 rounded-full animate-bounce motion-reduce:animate-none"
            :class="isDark ? 'bg-sky-400' : 'bg-sky-500'"
            :style="{ animationDelay: `${(i - 1) * 0.14}s` }"
          />
        </div>
        <p
          class="text-[11px] font-semibold"
          :class="isDark ? 'text-slate-500' : 'text-slate-400'"
        >
          Tayyorlanmoqda…
        </p>
      </div>
    </div>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import type { ThemeName } from '~/utils/themeChrome'
import { useAuthStore } from '~/stores/auth.store'
import { THEME_CHROME } from '~/composables/useTheme'
import {
  readThemePreferenceFromCookie,
  resolveEffectiveThemeName,
} from '~/utils/themeBoot'
import { isPwaStandalone } from '~/utils/appEmbed'
import {
  readHostPrefersDark,
  readDevicePrefersDark,
  pwaIgnoresSystemColorScheme,
} from '~/utils/themeChrome'

const authStore = useAuthStore()
const { effectiveTheme, theme: themePref } = useTheme()

const readDomTheme = (): ThemeName | null => {
  if (!import.meta.client) return null
  const root = document.documentElement
  if (root.classList.contains('dark') || root.dataset.ztTheme === 'dark') return 'dark'
  if (root.dataset.ztTheme === 'light') return 'light'
  return null
}

const inPwa = computed(() => import.meta.client && isPwaStandalone())
const gateThemeTick = ref(0)

const resolveGateTheme = (): ThemeName => {
  void gateThemeTick.value
  if (import.meta.client) {
    const dom = readDomTheme()
    if (dom) return dom
    const pref = String(themePref.value || readThemePreferenceFromCookie() || 'system').trim() as
      | 'system'
      | 'light'
      | 'dark'
    if (pref === 'dark' || pref === 'light') return pref
    if (pwaIgnoresSystemColorScheme()) return 'light'
    return resolveEffectiveThemeName(
      pref,
      readHostPrefersDark() || readDevicePrefersDark(),
    )
  }
  return effectiveTheme.value
}

const isDark = computed(() => resolveGateTheme() === 'dark')

let gateThemeObserver: MutationObserver | undefined

onMounted(() => {
  gateThemeTick.value += 1
  gateThemeObserver = new MutationObserver(() => {
    gateThemeTick.value += 1
  })
  gateThemeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-zt-theme', 'data-zt-host-dark'],
  })
})

onBeforeUnmount(() => {
  gateThemeObserver?.disconnect()
  gateThemeObserver = undefined
})

watch([themePref, effectiveTheme], () => {
  gateThemeTick.value += 1
})

const gateBackground = computed(() => THEME_CHROME[isDark.value ? 'dark' : 'light'])

const gateGlowStyle = computed(() =>
  isDark.value
    ? 'background: radial-gradient(circle at 30% 20%, rgba(14,165,233,0.08), transparent 45%), radial-gradient(circle at 70% 80%, rgba(99,102,241,0.06), transparent 40%)'
    : 'background: radial-gradient(circle at 30% 20%, rgba(14,165,233,0.12), transparent 45%), radial-gradient(circle at 70% 80%, rgba(99,102,241,0.1), transparent 40%)',
)

/** Faqat client + sessionReady — SSR/noto'g'ri hisob hech qachon ko'rinmasin */
const ready = computed(() => import.meta.client && authStore.sessionReady)
</script>