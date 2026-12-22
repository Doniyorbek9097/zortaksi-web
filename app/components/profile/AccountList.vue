<template>
  <div
    ref="listRef"
    class="divide-y divide-slate-100 dark:divide-slate-800"
    :class="reordering ? 'select-none' : ''"
  >
    <div
      v-for="(acc, index) in displayedAccounts"
      :key="acc.userId"
      data-account-row
      class="transition-opacity"
      :class="dragIndex === index ? 'opacity-90 bg-slate-50/80 dark:bg-slate-800/50' : ''"
    >
      <ProfileAccountItem
        reorderable
        :name="accName(acc)"
        :phone="`+${acc.phoneNumber}`"
        :avatar="acc.avatar"
        :user-id="acc.userId"
        :active="String(acc.userId) === String(accountStore.activeUserId || '')"
        :disabled="disabled || reordering"
        @select="emit('select', acc)"
        @delete="emit('delete', acc)"
        @reorder-start="startDrag(index, $event)"
      />
    </div>
    <button
      v-if="canExpand"
      type="button"
      class="flex w-full items-center justify-center gap-2 px-4 py-3 text-[13px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/5 active:bg-indigo-500/10 transition-colors border-t border-slate-100 dark:border-slate-800"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <font-awesome-icon
        icon="fa-solid fa-chevron-down"
        class="text-[11px] transition-transform"
        :class="expanded ? 'rotate-180' : ''"
      />
      {{ expanded ? 'Kamroq ko\'rsatish' : `Barchasini ko'rish (${accountStore.accounts.length})` }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { ILocalAccount } from '~/types'
import { useAccountStore } from '~/stores/account.store'

defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  select: [acc: ILocalAccount]
  delete: [acc: ILocalAccount]
}>()

const accountStore = useAccountStore()

const VISIBLE_ACCOUNTS = 5
const expanded = ref(false)

const canExpand = computed(() => accountStore.accounts.length > VISIBLE_ACCOUNTS)

const displayedAccounts = computed(() => {
  const all = accountStore.accounts
  if (expanded.value || all.length <= VISIBLE_ACCOUNTS) return all
  return all.slice(0, VISIBLE_ACCOUNTS)
})

const accName = (acc: ILocalAccount) => {
  const n = [acc.firstName, acc.lastName].filter(Boolean).join(' ').trim()
  if (n) return n
  if (acc.username) return `@${acc.username}`
  return acc.phoneNumber ? `+${acc.phoneNumber}` : 'Hisob'
}

const { listRef, dragIndex, reordering, startDrag } = useAccountListReorder(
  (from, to) => accountStore.moveAccount(from, to),
)
</script>