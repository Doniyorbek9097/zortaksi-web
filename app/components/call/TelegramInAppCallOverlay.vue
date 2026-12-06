<template>
  <Teleport to="body">
    <div
      v-if="state.visible"
      class="fixed inset-0 z-[200] flex flex-col text-white overflow-hidden"
      style="background: linear-gradient(165deg, #5eb8f5 0%, #6b8cff 42%, #b06cf0 78%, #e878c8 100%)"
    >
      <div class="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-4 text-center">
        <div
          class="w-[118px] h-[118px] rounded-full overflow-hidden shadow-xl ring-4 ring-white/25 flex items-center justify-center shrink-0"
          :class="state.peerAvatar ? '' : 'bg-gradient-to-br from-rose-400 to-fuchsia-500'"
        >
          <img
            v-if="state.peerAvatar"
            :src="state.peerAvatar"
            alt=""
            class="w-full h-full object-cover"
          >
          <span v-else class="text-5xl font-black text-white drop-shadow">{{ state.peerInitial }}</span>
        </div>

        <p class="mt-6 text-2xl font-bold tracking-tight drop-shadow-sm max-w-full truncate px-2">
          {{ state.peerName }}
        </p>

        <p
          v-if="state.phase === 'active' && durationLabel"
          class="mt-3 text-lg font-semibold tabular-nums text-white/95"
        >
          {{ durationLabel }}
        </p>
        <p
          v-else-if="state.error"
          class="mt-3 text-sm font-bold text-red-100 px-4"
        >
          {{ state.error }}
        </p>
        <p v-else class="mt-3 text-base font-medium text-white/90">
          {{ state.statusText }}{{ animatedDots }}
        </p>
      </div>

      <div class="pb-10 pt-4 px-8 safe-area-pad">
        <div class="flex items-end justify-center gap-10 max-w-md mx-auto">
          <button
            type="button"
            class="flex flex-col items-center gap-2 min-w-[72px]"
            :class="state.speakerOn ? 'opacity-100' : 'opacity-80'"
            @click="toggleSpeaker"
          >
            <span
              class="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors"
              :class="state.speakerOn ? 'bg-white/25 backdrop-blur-sm' : 'bg-white/15'"
            >
              <font-awesome-icon
                icon="fa-solid fa-volume-high"
                class="text-xl"
              />
            </span>
            <span class="text-[11px] font-bold text-white/95">Karnay</span>
          </button>

          <button
            type="button"
            class="flex flex-col items-center gap-2 min-w-[72px]"
            @click="hangup"
          >
            <span class="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-xl shadow-red-900/30 active:scale-95 transition-transform">
              <font-awesome-icon icon="fa-solid fa-phone-slash" class="text-xl rotate-[135deg]" />
            </span>
            <span class="text-[11px] font-bold text-white/95 text-center leading-tight max-w-[88px]">
              Chaqiruvni tugatish
            </span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useTelegramInAppCall } from '~/composables/call/useTelegramInAppCall'

const { state, hangup, toggleSpeaker } = useTelegramInAppCall()

const now = ref(Date.now())
let tickTimer: ReturnType<typeof setInterval> | null = null

watch(
  () => state.value.visible,
  (v) => {
    if (tickTimer) {
      clearInterval(tickTimer)
      tickTimer = null
    }
    if (v) {
      tickTimer = setInterval(() => {
        now.value = Date.now()
      }, 500)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (tickTimer) clearInterval(tickTimer)
})

const durationLabel = computed(() => {
  if (state.value.phase !== 'active' || !state.value.activeSince) return ''
  const sec = Math.max(0, Math.floor((now.value - state.value.activeSince) / 1000))
  const mm = String(Math.floor(sec / 60)).padStart(2, '0')
  const ss = String(sec % 60).padStart(2, '0')
  return `${mm}:${ss}`
})

const animatedDots = computed(() => {
  if (state.value.phase !== 'connecting' && state.value.phase !== 'ringing') return ''
  const step = Math.floor(now.value / 450) % 4
  return '.'.repeat(step)
})
</script>