<template>
  <div
    class="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
    :class="compact ? 'gap-1.5' : 'gap-2'"
  >
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="rounded-lg font-black transition-all leading-tight"
      :class="[
        compact ? 'py-2 text-[12px]' : 'py-2.5 text-sm',
        modelValue === opt.value
          ? 'bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 shadow-sm'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
      ]"
      @click="$emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
export type ScriptType = 'latin' | 'cyrillic'

interface Props {
  modelValue: ScriptType
  compact?: boolean
}

withDefaults(defineProps<Props>(), {
  compact: false,
})
defineEmits<{ 'update:modelValue': [value: ScriptType] }>()

const options: { value: ScriptType; label: string }[] = [
  { value: 'latin', label: 'Lotin' },
  { value: 'cyrillic', label: 'Kirill' },
]
</script>
