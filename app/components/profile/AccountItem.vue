<template>
  <div class="relative overflow-hidden isolate">
    <div
      v-if="showDeleteHint"
      class="absolute inset-y-0 right-0 w-11 flex items-center justify-center pointer-events-none z-0"
    >
      <div
        class="w-8 h-8 rounded-full flex items-center justify-center bg-red-500 text-white shadow-sm transition-opacity"
        :style="{ opacity: deleteOpacity }"
      >
        <font-awesome-icon icon="fa-solid fa-trash" class="text-[12px]" />
      </div>
    </div>

    <div
      class="relative z-10 flex items-center gap-2 sm:gap-3 pl-2 pr-4 py-3 transition-colors will-change-transform"
      :class="[
        active ? 'bg-emerald-500/5' : 'active:bg-slate-50 dark:active:bg-slate-800/40',
        dragging ? '' : 'transition-transform duration-200',
      ]"
      :style="{ transform: `translate3d(${translateX}px,0,0)`, touchAction: 'pan-y pinch-zoom' }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <button
        v-if="reorderable"
        type="button"
        class="shrink-0 w-8 h-10 flex items-center justify-center rounded-lg text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 touch-none cursor-grab active:cursor-grabbing"
        aria-label="Hisob tartibini o'zgartirish"
        @pointerdown.stop.prevent="emit('reorder-start', $event)"
      >
        <font-awesome-icon icon="fa-solid fa-grip-vertical" class="text-sm" />
      </button>
      <button
        type="button"
        class="flex items-center gap-3 flex-1 min-w-0 text-left touch-manipulation py-0.5 disabled:opacity-50"
        :disabled="disabled"
        @click.stop="onSelect"
      >
        <ProfileAvatar :name="name" :src="avatar" :user-id="userId" size="sm" />

        <div class="flex-1 min-w-0">
          <p
            v-if="label"
            class="text-[10px] font-black uppercase tracking-wide text-indigo-500 dark:text-indigo-400 truncate"
          >
            {{ label }}
          </p>
          <p class="text-sm font-black text-slate-900 dark:text-white truncate">{{ name }}</p>
          <p class="text-[11px] font-mono font-medium text-slate-400 dark:text-slate-500 truncate">
            ID {{ userId || '—' }}
          </p>
          <p class="text-[12px] font-medium text-slate-400 dark:text-slate-500 truncate">{{ phone }}</p>
        </div>

        <span
          v-if="active"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-wide shrink-0"
        >
          <font-awesome-icon icon="fa-solid fa-check" class="text-[9px]" />
          Faol
        </span>
      </button>
      <button
        type="button"
        class="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
        aria-label="Hisobni tahrirlash"
        :disabled="disabled"
        @click.stop="emit('edit')"
      >
        <font-awesome-icon icon="fa-solid fa-pen" class="text-[13px]" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  name: string
  phone: string
  label?: string
  avatar?: string
  userId?: string
  active?: boolean
  disabled?: boolean
  reorderable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  reorderable: false,
})

const emit = defineEmits<{
  select: []
  delete: []
  edit: []
  'reorder-start': [event: PointerEvent]
}>()

const {
  translateX,
  dragging,
  moved,
  deleteOpacity,
  showDeleteHint,
  onPointerDown,
  onPointerMove,
  onPointerUp,
} = useSwipeToDelete(() => emit('delete'), {
  enabled: () => !props.disabled,
})

const onSelect = () => {
  if (moved.value) {
    moved.value = false
    return
  }
  emit('select')
}
</script>
