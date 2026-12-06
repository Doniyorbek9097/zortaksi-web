<template>
  <header
    class="flex items-center justify-between gap-2 sticky top-0 z-30 -mx-4 px-4 py-2 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-800/50"
  >
    <div class="flex items-center gap-2.5 min-w-0">
      <NuxtLink
        to="/admin/dashboard"
        class="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-500 bg-white dark:bg-slate-900 shrink-0 active:scale-95"
        aria-label="Orqaga"
      >
        <font-awesome-icon icon="fa-solid fa-arrow-left" class="text-xs" />
      </NuxtLink>
      <div class="min-w-0">
        <h1 class="text-[15px] font-black tracking-tight text-slate-900 dark:text-white truncate">
          {{ title }}
        </h1>
        <p class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5 truncate">
          {{ subtitle }}
        </p>
      </div>
    </div>
    <button
      type="button"
      class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-black text-white bg-sky-500 hover:bg-sky-600 active:scale-95 shadow-sm shadow-sky-500/30 disabled:opacity-60"
      :disabled="createDisabled"
      @click="emit('create')"
    >
      <font-awesome-icon icon="fa-solid fa-plus" class="text-[10px]" />
      {{ createLabel }}
    </button>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  createLabel: string
  createDisabled?: boolean
}>()

const emit = defineEmits<{ create: [] }>()
</script>