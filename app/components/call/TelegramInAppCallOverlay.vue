<template>
  <Teleport to="body">
    <div
      v-if="state.visible"
      class="fixed inset-0 z-[200] flex flex-col items-center justify-between bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white px-6 py-10"
    >
      <div class="w-full max-w-sm text-center space-y-3 pt-8">
        <div
          class="mx-auto w-20 h-20 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center animate-pulse"
        >
          <font-awesome-icon icon="fa-brands fa-telegram" class="text-4xl text-sky-400" />
        </div>
        <p class="text-xl font-black">{{ state.peerName }}</p>
        <p class="text-sm font-bold text-sky-200/90">{{ state.label }}</p>
        <p v-if="state.error" class="text-[13px] font-bold text-red-300 px-2">{{ state.error }}</p>
        <p
          v-else-if="state.phase === 'ringing' || state.phase === 'active'"
          class="text-[11px] font-medium text-slate-400 px-4 leading-relaxed"
        >
          ZorTaksi ichida, ulangan Telegram akkauntingiz orqali.
        </p>
      </div>

      <button
        type="button"
        class="w-16 h-16 rounded-full bg-red-500 shadow-lg shadow-red-500/40 flex items-center justify-center active:scale-95 transition-transform"
        aria-label="Qo'ng'iroqni tugatish"
        @click="hangup"
      >
        <font-awesome-icon icon="fa-solid fa-phone-slash" class="text-xl" />
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useTelegramInAppCall } from '~/composables/call/useTelegramInAppCall'

const { state, hangup } = useTelegramInAppCall()
</script>