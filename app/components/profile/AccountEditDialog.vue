<template>
  <BaseOverlayDialog v-model="open" history-key="ztProfileAccountEdit" @close="close">
    <div
      class="w-full md:max-w-sm max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 md:p-6"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="text-lg font-black text-slate-900 dark:text-white">Hisobni tahrirlash</h3>
          <p class="mt-0.5 text-[12px] font-medium text-slate-400 dark:text-slate-500">
            Nom va sarlavha faqat shu qurilmada saqlanadi
          </p>
        </div>
        <button
          type="button"
          class="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          aria-label="Yopish"
          @click="close"
        >
          <font-awesome-icon icon="fa-solid fa-times" />
        </button>
      </div>

      <p
        v-if="account"
        class="mt-4 text-[11px] font-bold text-slate-400 dark:text-slate-500"
      >
        ID: <span class="font-mono text-slate-600 dark:text-slate-300">{{ account.userId }}</span>
      </p>

      <div class="mt-4 space-y-3.5">
        <label class="block">
          <span class="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Hisob nomi
          </span>
          <input
            v-model="customName"
            type="text"
            maxlength="64"
            placeholder="Masalan: Asosiy hisob"
            class="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </label>
        <label class="block">
          <span class="text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Sarlavha (ixtiyoriy)
          </span>
          <input
            v-model="label"
            type="text"
            maxlength="32"
            placeholder="Masalan: Ish, Oilaviy"
            class="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </label>
        <p class="text-[11px] leading-snug text-slate-400 dark:text-slate-500">
          Telegramdagi asl ism: <span class="font-semibold text-slate-600 dark:text-slate-300">{{ autoName }}</span>
        </p>
      </div>

      <button
        type="button"
        class="mt-5 w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm active:scale-[0.98] transition-all"
        @click="save"
      >
        Saqlash
      </button>
    </div>
  </BaseOverlayDialog>
</template>

<script setup lang="ts">
import type { ILocalAccount } from '~/types'
import { useAccountStore } from '~/stores/account.store'
import { accountAutoName } from '~/utils/accountDisplay'

const props = defineProps<{
  modelValue: boolean
  account: ILocalAccount | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const accountStore = useAccountStore()

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const customName = ref('')
const label = ref('')

const autoName = computed(() => (props.account ? accountAutoName(props.account) : ''))

watch(
  () => [props.modelValue, props.account] as const,
  ([visible, acc]) => {
    if (!visible || !acc) return
    customName.value = String(acc.customName || '').trim()
    label.value = String(acc.label || '').trim()
  },
  { immediate: true },
)

const close = () => {
  open.value = false
}

const save = () => {
  if (!props.account) return
  accountStore.updateAccountMeta(props.account.userId, {
    customName: customName.value,
    label: label.value,
  })
  close()
}
</script>