<template>
  <BaseOverlayDialog v-model="open" history-key="ztAdminTariffForm" @close="close">
    <div
      class="zt-dialog-panel w-full max-w-full min-w-0 max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 md:p-6"
    >
      <div class="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 class="text-lg font-black text-slate-900 dark:text-white">
            {{ editing ? 'Tarifni tahrirlash' : 'Yangi tarif' }}
          </h3>
          <p class="mt-0.5 text-[11px] font-medium text-slate-400">
            {{ kindLabel }}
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

      <slot />
    </div>
  </BaseOverlayDialog>
</template>

<script setup lang="ts">
import { tariffServicesLabel } from '~/utils/tariffServices'

const props = defineProps<{
  editing?: boolean
  serviceBuyurtma?: boolean
  servicePost?: boolean
}>()

const open = defineModel<boolean>({ required: true })

const emit = defineEmits<{
  cancel: []
}>()

const kindLabel = computed(() =>
  tariffServicesLabel({
    buyurtma: props.serviceBuyurtma !== false,
    post: !!props.servicePost,
  }),
)

const close = () => {
  open.value = false
  emit('cancel')
}
</script>