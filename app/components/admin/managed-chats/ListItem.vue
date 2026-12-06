<template>
  <a
    :href="telegramHref"
    target="_blank"
    rel="noopener noreferrer"
    class="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 active:scale-[0.99] transition-transform"
    @click.prevent="onOpen"
  >
    <ProfileAvatar
      :name="chat.title"
      :src="chat.avatar"
      size="xl"
      shape="rounded"
    />
    <div class="flex-1 min-w-0">
      <h3 class="text-[14px] font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">
        {{ chat.title }}
      </h3>
      <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">
        <span v-if="chat.username">@{{ chat.username.replace(/^@/, '') }}</span>
        <span v-else class="text-slate-400">@username yo'q</span>
      </p>
    </div>
    <div class="shrink-0 text-right">
      <p class="text-[12px] font-black tabular-nums text-slate-700 dark:text-slate-200">
        {{ membersLabel }}
      </p>
      <p class="text-[9px] font-bold uppercase tracking-wide text-slate-400 mt-0.5">
        a'zo
      </p>
    </div>
  </a>
</template>

<script setup lang="ts">
import type { AdminManagedChat } from '~/composables/admin/useAdminManagedChats'
import { formatMemberCount } from '~/composables/admin/useAdminManagedChats'
const props = defineProps<{ chat: AdminManagedChat }>()

const membersLabel = computed(() => formatMemberCount(props.chat.membersCount))

const telegramHref = computed(() => {
  const u = String(props.chat.username || '').replace(/^@/, '').trim()
  if (u) return `https://t.me/${u}`
  return undefined
})

const onOpen = () => {
  if (!telegramHref.value || !import.meta.client) return
  window.open(telegramHref.value, '_blank', 'noopener,noreferrer')
}
</script>