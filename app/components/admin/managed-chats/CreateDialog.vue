<template>
  <BaseConfirmDialog
    :model-value="modelValue"
    :title="title"
    :message="hint"
    confirm-text="Yaratish"
    cancel-text="Bekor"
    variant="primary"
    :loading="loading"
    :close-on-confirm="false"
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="onConfirm"
    @cancel="emit('update:modelValue', false)"
  >
    <label class="block mt-3">
      <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Nom</span>
      <input
        v-model="localTitle"
        type="text"
        maxlength="128"
        class="mt-1.5 w-full px-3 py-2.5 rounded-xl text-[14px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
        :placeholder="placeholder"
        @keydown.enter.prevent="onConfirm"
      />
    </label>
    <p v-if="error" class="mt-2 text-[11px] font-semibold text-red-500">{{ error }}</p>
  </BaseConfirmDialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
  title: string
  hint: string
  placeholder: string
  loading?: boolean
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  submit: [title: string]
}>()

const localTitle = ref('')

watch(
  () => props.modelValue,
  (open) => {
    if (open) localTitle.value = ''
  },
)

const onConfirm = () => {
  const t = localTitle.value.trim()
  if (t.length < 2) return
  emit('submit', t)
}
</script>