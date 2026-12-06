<template>
  <Teleport to="body">
    <Transition name="cd-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[10050] flex items-end justify-center md:items-center bg-black/45 backdrop-blur-sm"
        @click.self="$emit('update:modelValue', false)"
      >
        <div
          class="w-full md:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5"
        >
          <h3 class="text-lg font-black text-slate-900 dark:text-white">Telefon qilish</h3>
          <p class="mt-1 text-[13px] font-medium text-slate-500 dark:text-slate-400">
            Qanday usulda bog‘lanasiz?
          </p>

          <div v-if="!showPhone && !showTelegram" class="mt-5 py-6 text-center text-[13px] font-bold text-slate-500">
            Qo‘ng‘iroq variantlari topilmadi
          </div>

          <div v-else class="mt-5 space-y-2.5">
            <button
              v-if="showPhone"
              type="button"
              class="w-full min-h-[52px] flex items-center justify-center gap-2.5 rounded-xl text-[14px] font-black text-violet-700 dark:text-violet-300 bg-violet-500/10 border border-violet-400/25 active:scale-[0.98] transition-transform"
              @click="$emit('phone')"
            >
              <font-awesome-icon icon="fa-solid fa-phone" class="text-base" />
              Telefon raqam bilan
            </button>
            <button
              v-if="showTelegram"
              type="button"
              class="w-full min-h-[52px] flex items-center justify-center gap-2.5 rounded-xl text-[14px] font-black text-sky-700 dark:text-sky-300 bg-sky-500/10 border border-sky-400/25 active:scale-[0.98] transition-transform"
              @click="$emit('telegram')"
            >
              <font-awesome-icon icon="fa-brands fa-telegram" class="text-base" />
              Telegram orqali
            </button>
          </div>

          <button
            type="button"
            class="mt-4 w-full py-3 rounded-xl text-sm font-black text-slate-500 bg-slate-100 dark:bg-slate-800"
            @click="$emit('update:modelValue', false)"
          >
            Bekor
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    showPhone?: boolean
    showTelegram?: boolean
  }>(),
  {
    showPhone: false,
    showTelegram: false,
  },
)

defineEmits<{
  'update:modelValue': [boolean]
  phone: []
  telegram: []
}>()
</script>

<style scoped>
.cd-fade-enter-active,
.cd-fade-leave-active {
  transition: opacity 0.18s ease;
}
.cd-fade-enter-active > div:last-child,
.cd-fade-leave-active > div:last-child {
  transition: transform 0.22s cubic-bezier(0.32, 0.72, 0, 1);
}
.cd-fade-enter-from,
.cd-fade-leave-to {
  opacity: 0;
}
.cd-fade-enter-from > div:last-child {
  transform: translateY(12px);
}
@media (min-width: 768px) {
  .cd-fade-enter-from > div:last-child {
    transform: scale(0.96);
  }
}
</style>