<template>
  <Teleport to="body">
    <Transition name="cd-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 flex items-end justify-center md:items-center bg-black/40 dark:bg-black/70 backdrop-blur-sm"
        :class="zClass"
        @click.self="onBackdrop"
      >
        <Transition name="cd-sheet" appear>
          <div v-if="modelValue" class="zt-dialog-shell" @click.stop>
            <slot />
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * Modal oyna — Telefon/browser Back (popstate) dialogni yopadi, sahifani emas.
 */
const modelValue = defineModel<boolean>({ required: true })

const props = withDefaults(
  defineProps<{
    /** history.state kaliti — har dialog turi uchun boshqacha */
    historyKey: string
    closeOnBackdrop?: boolean
    /** 10000 — filter/welcome kabi yuqori qatlam */
    elevated?: boolean
  }>(),
  {
    closeOnBackdrop: true,
    elevated: false,
  },
)

const emit = defineEmits<{
  close: []
}>()

const zClass = computed(() => (props.elevated ? 'z-[10000]' : 'z-[9999]'))

function requestClose() {
  if (!modelValue.value) return
  modelValue.value = false
  emit('close')
}

function onBackdrop() {
  if (props.closeOnBackdrop) requestClose()
}

const { disarm } = useHistoryBackClose(modelValue, requestClose, { key: props.historyKey })

defineExpose({ disarm, close: requestClose })
</script>

<style scoped>
.cd-fade-enter-active,
.cd-fade-leave-active {
  transition: opacity 0.2s ease;
}
.cd-fade-enter-from,
.cd-fade-leave-to {
  opacity: 0;
}

.cd-sheet-enter-active,
.cd-sheet-leave-active {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease;
}
.cd-sheet-enter-from,
.cd-sheet-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

@media (min-width: 768px) {
  .cd-sheet-enter-from,
  .cd-sheet-leave-to {
    transform: scale(0.92);
    opacity: 0;
  }
}
</style>