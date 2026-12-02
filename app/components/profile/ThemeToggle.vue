<template>
  <div
    class="grid grid-cols-3 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
    :class="compact ? 'gap-1' : 'gap-1.5'"
  >
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="rounded-lg font-black transition-all leading-tight"
      :class="[
        compact ? 'py-1.5 text-[11px]' : 'py-2 text-[12px]',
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
import type { ThemePreference } from '~/utils/themeChrome'

interface Props {
  modelValue: ThemePreference
  compact?: boolean
}

withDefaults(defineProps<Props>(), {
  compact: false,
})
defineEmits<{ 'update:modelValue': [value: ThemePreference] }>()

const options: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Tizim' },
  { value: 'light', label: 'Yorug\'' },
  { value: 'dark', label: 'Qorong\'u' },
]
</script>