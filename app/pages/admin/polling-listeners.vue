<template>
  <div class="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-4xl px-4 pt-0 pb-28 space-y-4">
    <header
      class="sticky top-0 z-30 -mx-4 px-4 py-2 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-800/50"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700"
          aria-label="Orqaga"
          @click="navigateTo('/admin/dashboard')"
        >
          <font-awesome-icon icon="fa-solid fa-arrow-left" />
        </button>
        <div class="min-w-0 flex-1">
          <h1 class="text-base font-black text-slate-900 dark:text-white">
            Polling tinglovchilar
          </h1>
          <p class="text-[10px] font-medium text-slate-400">
            Guruhlarni tinglash (polling) faol haydovchilar
          </p>
        </div>
        <button
          type="button"
          class="w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 border border-sky-200 dark:border-sky-800"
          :disabled="loading"
          aria-label="Yangilash"
          @click="load"
        >
          <font-awesome-icon
            icon="fa-solid fa-rotate"
            :class="loading ? 'animate-spin' : ''"
          />
        </button>
      </div>
    </header>

    <div v-if="loading && !items.length" class="space-y-3">
      <div
        v-for="n in 4"
        :key="n"
        class="h-28 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse"
      />
    </div>

    <BaseEmptyState
      v-else-if="!items.length"
      icon="fa-solid fa-rotate"
      title="Faol polling tinglovchi yo'q"
      subtitle="Admin panelda «Guruhlarni tinglash» orqali qo'shiladi"
      tone="slate"
    />

    <div v-else class="space-y-3">
      <article
        v-for="row in items"
        :key="row.userId"
        class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
      >
        <button
          type="button"
          class="w-full text-left p-4 flex items-start gap-3 active:bg-slate-50 dark:active:bg-slate-800/50 transition-colors"
          @click="openDriver(row.userId)"
        >
          <ProfileAvatar
            :name="row.name"
            :src="avatarUrl(row.avatar, row.userId)"
            :user-id="row.userId"
            size="md"
            shape="rounded"
          />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-black text-slate-900 dark:text-white truncate">
              {{ row.name }}
            </p>
            <p v-if="row.phone" class="text-[12px] font-medium text-slate-400 truncate">
              {{ row.phone }}
            </p>
            <p v-if="row.username" class="text-[11px] text-slate-400 truncate">
              @{{ row.username.replace(/^@/, '') }}
            </p>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/15 text-sky-700 dark:text-sky-300"
              >
                {{ row.groupCount }} guruh
              </span>
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-300 truncate max-w-full"
              >
                {{ row.regionTitle || row.regionSlug || 'Hudud' }}
              </span>
            </div>
          </div>
          <font-awesome-icon
            icon="fa-solid fa-chevron-right"
            class="text-slate-300 dark:text-slate-600 mt-2 shrink-0"
          />
        </button>

        <div class="px-4 pb-4">
          <button
            type="button"
            class="w-full py-2.5 rounded-xl text-[12px] font-black text-white bg-rose-500 hover:bg-rose-600 active:scale-[0.98] transition-all disabled:opacity-50"
            :disabled="stoppingId === row.userId"
            @click.stop="stopListening(row.userId)"
          >
            <font-awesome-icon
              v-if="stoppingId === row.userId"
              icon="fa-solid fa-spinner"
              class="animate-spin mr-1"
            />
            Tinglashni to'xtatish
          </button>
        </div>
      </article>
    </div>

    <p v-if="error" class="text-center text-[12px] font-bold text-red-500">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
type PollingListenerRow = {
  userId: string
  name: string
  phone?: string
  username?: string
  avatar?: string
  regionSlug: string
  regionTitle?: string
  groupCount: number
  groupIds: string[]
  updatedAt?: string
}

definePageMeta({ layout: 'admin' })

const { avatarUrl } = useMediaUrl()
const items = ref<PollingListenerRow[]>([])
const loading = ref(false)
const error = ref('')
const stoppingId = ref('')

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await useApi<{ items: PollingListenerRow[] }>(
      '/drivers/listen-config/active',
    )
    if (!res.success) throw new Error(res.message || 'Yuklanmadi')
    items.value = res.data?.items || []
  } catch (e: any) {
    error.value = e?.message || 'Xatolik'
  } finally {
    loading.value = false
  }
}

const openDriver = (userId: string) => {
  void navigateTo(`/driver/user/${encodeURIComponent(userId)}`)
}

const stopListening = async (userId: string) => {
  stoppingId.value = userId
  error.value = ''
  try {
    const res = await useApi(
      `/drivers/${encodeURIComponent(userId)}/listen-config/stop`,
      { method: 'PATCH' },
    )
    if (!res.success) throw new Error(res.message || 'To\'xtatilmadi')
    items.value = items.value.filter((r) => r.userId !== userId)
  } catch (e: any) {
    error.value = e?.message || 'To\'xtatilmadi'
  } finally {
    stoppingId.value = ''
  }
}

onMounted(() => void load())
</script>