<template>
  <div class="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-4xl px-4 pt-0 pb-28 space-y-3">
    <AdminManagedChatsPageHeader
      title="Kanallar"
      subtitle="Admin ochgan broadcast kanallar"
      create-label="Yangi kanal"
      :create-disabled="creating"
      @create="showCreate = true"
    />

    <p v-if="error && !loading" class="text-[12px] font-semibold text-red-500 text-center">
      {{ error }}
    </p>

    <div v-if="loading && !chats.length" class="space-y-2">
      <div
        v-for="n in 6"
        :key="n"
        class="h-[72px] rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse"
      />
    </div>

    <BaseEmptyState
      v-else-if="!chats.length"
      icon="fa-solid fa-tower-broadcast"
      title="Kanal topilmadi"
      subtitle="Admin userbot hali kanal yaratmagan yoki sessiya ulanmagan"
      tone="slate"
    >
      <button
        type="button"
        class="mt-3 px-4 py-2 rounded-xl text-[12px] font-black text-sky-600 border border-sky-200 dark:border-sky-800"
        @click="load(true)"
      >
        Yangilash
      </button>
    </BaseEmptyState>

    <ul v-else class="space-y-2">
      <li v-for="c in chats" :key="c.id">
        <AdminManagedChatsListItem :chat="c" />
      </li>
    </ul>

    <AdminManagedChatsCreateDialog
      v-model="showCreate"
      title="Yangi kanal"
      hint="Telegramda yangi broadcast kanal yaratiladi (admin userbot egasi)."
      placeholder="Masalan: Zor Taksi yangiliklari"
      :loading="creating"
      :error="createError"
      :check-username="checkUsername"
      @submit="onCreate"
    />
  </div>
</template>

<script setup lang="ts">
import { useAdminManagedChats } from '~/composables/admin/useAdminManagedChats'
import { isAdminUser } from '~/utils/userRole'
import { useAuthStore } from '~/stores/auth.store'

definePageMeta({ layout: 'admin' })

const authStore = useAuthStore()
const { chats, loading, creating, error, load, create, checkUsername } =
  useAdminManagedChats('channel')

const showCreate = ref(false)
const createError = ref('')

watch(
  () => authStore.sessionReady,
  (ready) => {
    if (!ready) return
    if (!isAdminUser(authStore.user)) {
      void navigateTo('/driver/dashboard', { replace: true })
      return
    }
    void load(true)
  },
  { immediate: true },
)

const onCreate = async (payload: import('~/composables/admin/useAdminManagedChats').CreateAdminManagedChatPayload) => {
  createError.value = ''
  const ok = await create(payload)
  if (ok) showCreate.value = false
  else createError.value = error.value
}

onMounted(() => {
  if (isAdminUser(authStore.user) && !chats.value.length) void load(true)
})
</script>