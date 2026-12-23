<template>
  <BaseOverlayDialog v-model="open" history-key="ztAdminMessage" @close="close">
    <div
      class="zt-dialog-panel w-full max-w-full min-w-0 bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 md:p-6"
    >
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-lg font-black text-slate-900 dark:text-white">
                  Xabar yuborish
                </h3>
                <p class="mt-0.5 text-[12px] font-medium text-slate-400">
                  {{ count }} ta haydovchiga Telegram orqali
                </p>
              </div>
              <button
                type="button"
                class="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Yopish"
                @click="close"
              >
                <font-awesome-icon icon="fa-solid fa-times" />
              </button>
            </div>

            <CommonTelegramHtmlEditor
              v-model="text"
              class="mt-4"
              toolbar="static"
              :rows="5"
              hide-hint
              placeholder="Xabar matnini yozing…"
            />

            <div class="mt-5 flex items-center gap-3">
              <button
                type="button"
                class="flex-1 py-3 rounded-xl text-sm font-black text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 active:scale-[0.98] transition-all"
                @click="close"
              >
                Bekor
              </button>
              <button
                type="button"
                :disabled="loading || !stripTelegramHtml(text).trim()"
                class="flex-[1.4] inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black text-white bg-sky-500 hover:bg-sky-600 shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all disabled:opacity-50"
                @click="onConfirm"
              >
                <font-awesome-icon
                  :icon="loading ? 'fa-solid fa-spinner' : 'fa-solid fa-paper-plane'"
                  :class="loading ? 'animate-spin' : ''"
                />
                Yuborish
              </button>
            </div>
    </div>
  </BaseOverlayDialog>
</template>

<script setup lang="ts">
import { stripTelegramHtml } from '~/utils/telegramHtml'

const props = defineProps<{
  modelValue: boolean
  count: number
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [boolean]
  confirm: [text: string]
}>()

const text = ref('')

watch(
  () => props.modelValue,
  open => {
    if (open) text.value = ''
  }
)

const open = useDialogOpen(
  () => props.modelValue,
  (v) => emit('update:modelValue', v),
)

const close = () => emit('update:modelValue', false)

const onConfirm = () => {
  const raw = text.value.trim()
  if (!stripTelegramHtml(raw).trim()) return
  emit('confirm', raw)
}
</script>
