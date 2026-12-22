<template>
  <div
    ref="listRef"
    class="divide-y divide-slate-100 dark:divide-slate-800"
    :class="reordering ? 'select-none' : ''"
  >
    <div
      v-for="(acc, index) in accountStore.accounts"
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