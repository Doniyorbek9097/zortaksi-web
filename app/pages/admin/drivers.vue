<template>
  <div class="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-4xl px-4 pt-0 pb-28 space-y-3">
    <div
      class="sticky top-0 z-30 -mx-4 px-4 pt-1.5 pb-3 space-y-3 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-lg border-b border-slate-200/50 dark:border-slate-800/50"
    >
      <header>
        <div class="flex items-center justify-between gap-2">
          <h1 class="text-base font-black text-slate-900 dark:text-white">Haydovchilar</h1>
          <button
            type="button"
            class="relative inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-all active:scale-95"
            :class="listFilterActive
              ? 'border-sky-400 bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-500/50'
              : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900'"
            aria-label="Filter"
            @click="filterDialogOpen = true"
          >
            <font-awesome-icon icon="fa-solid fa-filter" class="text-[14px]" />
            <span
              v-if="listFilterActive"
              class="absolute top-1 right-1 w-2 h-2 rounded-full bg-sky-500 ring-2 ring-white dark:ring-slate-900"
            />
          </button>
        </div>
        <p
          v-if="listFilterActive"
          class="mt-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 truncate"
        >
          {{ listFilterSummary }}
        </p>
      </header>

      <AdminDriversFilterTabs v-model="filter" :tabs="filterTabs" />

      <AdminDriversSearchInput v-model="search" />

      <AdminDriversSelectBar
        :count="store.total"
        :selected-count="selected.size"
        :all-selected="allSelected"
        @toggle-all="toggleAll"
        @message="openBulkMessage"
      />
    </div>

    <div v-if="store.isLoading" class="space-y-3">
      <div
        v-for="n in 4"
        :key="n"
        class="h-28 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse"
      />
    </div>

    <BaseEmptyState
      v-else-if="!list.length"
      icon="fa-solid fa-users"
      title="Haydovchi topilmadi"
      tone="slate"
    />

    <div v-else class="space-y-3">
      <AdminDriversDriverCard
        v-for="d in list"
        :key="d.id"
        :name="d.name"
        :phone="d.phone"
        :avatar="d.avatar"
        :user-id="d.id"
        :active="d.active"
        :listen-groups="!!d.listenGroups"
        :listen-polling-active="!!d.listenPollingActive"
        :listen-polling-group-count="d.listenPollingGroupCount ?? 0"
        :listen-polling-region-title="d.listenPollingRegionTitle"
        :listen-polling-region-slug="d.listenPollingRegionSlug"
        :stopping-polling="stoppingPollingId === d.id"
        :clearing-debt="clearingDebtId === d.id"
        :balance="d.balance"
        :tariff-line="d.tariffLine"
        :registered-at="d.registeredAt"
        :role="d.role"
        :selected="selected.has(d.id)"
        @toggle="toggleOne(d.id)"
        @message="openSingleMessage(d)"
        @call="onCall(d)"
        @balance="openBalance(d)"
        @tariff="openTariff(d)"
        @block="onBlock(d)"
        @stop-polling="onStopPolling(d)"
        @clear-debt="onClearDebt(d)"
        @open="openDriver(d.id)"
      />

      <!-- Infinite scroll sentinel -->
      <div ref="sentinel" class="h-1" />

      <div v-if="store.isLoadingMore" class="space-y-3">
        <div
          v-for="n in 2"
          :key="n"
          class="h-28 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse"
        />
      </div>

      <p
        v-else-if="!store.hasMore && list.length"
        class="py-3 text-center text-[12px] font-bold text-slate-400 dark:text-slate-500"
      >
        — Hammasi yuklandi —
      </p>
    </div>

    <p v-if="error" class="text-center text-[12px] font-bold text-red-500">{{ error }}</p>
    <p v-if="success" class="text-center text-[12px] font-bold text-emerald-500">{{ success }}</p>

    <AdminDriversBalanceDialog
      v-model="balanceOpen"
      :name="balanceTarget?.name || ''"
      :balance="balanceTarget?.balance || 0"
      :loading="store.isSaving"
      @confirm="saveBalance"
      @payment="onPaymentPage"
    />

    <AdminDriversTariffDialog
      v-model="tariffOpen"
      :balance="tariffTarget?.balance || 0"
      :tariffs="tariffStore.tariffs"
      :loading="store.isSaving"
      @confirm="saveTariff"
    />

    <AdminDriversMessageDialog
      v-model="messageOpen"
      :count="messageIds.length"
      :loading="store.isSaving"
      @confirm="sendMessages"
    />

    <AdminDriversListFilterDialog
      v-model="filterDialogOpen"
      :value="store.listSubFilter"
      :tariff-slug="store.listTariffSlug"
      :region-slug="store.listRegionSlug"
      :tariffs="buyurtmaTariffs"
      @apply="onListFilterApply"
    />

    <BaseConfirmDialog
      v-model="stopPollingOpen"
      title="Pollingni to'xtatish"
      :message="stopPollingTarget
        ? `«${stopPollingTarget.name}» uchun guruh polling tinglash to'xtatilsinmi?`
        : ''"
      confirm-text="To'xtatish"
      cancel-text="Bekor"
      variant="danger"
      :loading="stoppingPollingId !== ''"
      @confirm="confirmStopPolling"
    />

    <BaseConfirmDialog
      v-model="clearDebtOpen"
      title="Qarzni uzish"
      :message="clearDebtTarget
        ? `«${clearDebtTarget.name}» ning ${formatDebt(clearDebtTarget.balance)} so'm qarzi uzilsinmi? Balans 0 ga tushadi va haydovchiga xabar yuboriladi.`
        : ''"
      confirm-text="Qarzni uzish"
      cancel-text="Bekor"
      variant="success"
      :loading="clearingDebtId !== ''"
      @confirm="confirmClearDebt"
    />

    <BaseConfirmDialog
      v-model="blockOpen"
      :title="blockTarget?.active ? 'Bloklash' : 'Blokdan chiqarish'"
      :message="blockTarget
        ? blockTarget.active
          ? `«${blockTarget.name}» ni bloklamoqchimisiz?`
          : `«${blockTarget.name}» ni faollashtirmoqchimisiz?`
        : ''"
      :confirm-text="blockTarget?.active ? 'Blokla' : 'Faollashtir'"
      cancel-text="Bekor"
      :variant="blockTarget?.active ? 'danger' : 'success'"
      :loading="store.isSaving"
      @confirm="confirmBlock"
    />
  </div>
</template>

<script setup lang="ts">
import type { DriverRow, DriverFilter, DriverSubFilter } from '~/stores/driver.store'
import { useDriverStore } from '~/stores/driver.store'
import { useContactCall } from '~/composables/call/useContactCall'
import { useTariffStore } from '~/stores/tariff.store'
import { openSupportChatInstant } from '~/utils/openSupportChat'
import {
  driverListFilterActive,
  driverListFilterSummary,
} from '~/utils/driverListFilterLabel'
import { resolveTariffServices } from '~/utils/tariffServices'
import { resolveDriverListSubFilterParam } from '~/utils/driverPollingSubFilter'

definePageMeta({ layout: 'admin', keepalive: true })

const store = useDriverStore()
const tariffStore = useTariffStore()

const filter = computed({
  get: () => store.listFilter,
  set: (v: DriverFilter) => {
    store.listFilter = v
  },
})
const search = computed({
  get: () => store.listSearch,
  set: (v: string) => {
    store.listSearch = v
  },
})
const selected = ref<Set<string>>(new Set())
const error = ref('')
const success = ref('')
const stoppingPollingId = ref('')
const stopPollingOpen = ref(false)
const stopPollingTarget = ref<DriverRow | null>(null)
const clearDebtOpen = ref(false)
const clearDebtTarget = ref<DriverRow | null>(null)
const clearingDebtId = ref('')

const balanceOpen = ref(false)
const balanceTarget = ref<DriverRow | null>(null)

const tariffOpen = ref(false)
const tariffTarget = ref<DriverRow | null>(null)

const messageOpen = ref(false)
const messageIds = ref<string[]>([])

const blockOpen = ref(false)
const blockTarget = ref<DriverRow | null>(null)
const filterDialogOpen = ref(false)

const buyurtmaTariffs = computed(() =>
  tariffStore.tariffs.filter((t) => resolveTariffServices(t).buyurtma),
)

const listFilterActive = computed(() =>
  driverListFilterActive({
    subFilter:
      resolveDriverListSubFilterParam(filter.value, store.listSubFilter || undefined) || '',
    tariffSlug: store.listTariffSlug,
    regionSlug: store.listRegionSlug,
  }),
)

const regionTitleBySlug = ref<Record<string, string>>({})

const loadRegionTitles = async () => {
  try {
    const res = await useApi('/bot-regions')
    const rows: Array<{ slug: string; title: string }> = res?.data?.regions ?? []
    regionTitleBySlug.value = Object.fromEntries(rows.map((r) => [r.slug, r.title]))
  } catch {
    regionTitleBySlug.value = {}
  }
}

const listFilterSummary = computed(() => {
  const tariffSlug = store.listTariffSlug
  const tariffName = tariffSlug
    ? buyurtmaTariffs.value.find((t) => t.slug === tariffSlug)?.name || tariffSlug
    : undefined
  const regionSlug = store.listRegionSlug
  const regionTitle = regionSlug
    ? regionTitleBySlug.value[regionSlug] || regionSlug
    : undefined
  const subFilter =
    resolveDriverListSubFilterParam(filter.value, store.listSubFilter || undefined) || ''
  return driverListFilterSummary({
    subFilter,
    tariffName,
    regionTitle,
  })
})

type PollingListenerSnap = {
  groupCount: number
  regionTitle?: string
  regionSlug?: string
}

const pollingByUserId = ref(new Map<string, PollingListenerSnap>())

const loadActivePollingListeners = async () => {
  try {
    const res = await useApi<{ items: Array<{
      userId: string
      groupCount: number
      regionTitle?: string
      regionSlug?: string
    }> }>('/drivers/listen-config/active')
    if (!res?.success) return
    const next = new Map<string, PollingListenerSnap>()
    for (const row of res.data?.items || []) {
      const uid = String(row.userId || '').trim()
      if (!uid) continue
      next.set(uid, {
        groupCount: Number(row.groupCount) || 0,
        regionTitle: row.regionTitle,
        regionSlug: row.regionSlug,
      })
    }
    pollingByUserId.value = next
  } catch {
    /* ro'yxat baribir ishlaydi */
  }
}

const withTariffLine = (d: DriverRow) => {
  const poll = pollingByUserId.value.get(d.id)
  const merged: DriverRow = poll && !d.listenPollingActive
    ? {
        ...d,
        listenPollingActive: poll.groupCount > 0,
        listenPollingGroupCount: poll.groupCount,
        listenPollingRegionTitle: poll.regionTitle,
        listenPollingRegionSlug: poll.regionSlug,
      }
    : { ...d }

  if (!merged.tariffName || !merged.expireAt) {
    return { ...merged, tariffLine: undefined as string | undefined }
  }
  const days =
    merged.daysLeft == null
      ? ''
      : merged.daysLeft < 0
        ? `(muddati o'tgan)`
        : `(${merged.daysLeft} kun)`
  return {
    ...merged,
    tariffLine: `${merged.tariffName} · ${merged.expireAt} ${days}`.trim(),
  }
}

const filterTabs = computed(() => [
  {
    value: 'all',
    label: 'Hammasi',
    icon: 'fa-solid fa-users',
    count: store.counts.all,
    tone: 'sky' as const,
  },
  {
    value: 'expiring',
    label: 'Muddat',
    icon: 'fa-solid fa-hourglass-half',
    count: store.counts.expiring,
    tone: 'amber' as const,
  },
  {
    value: 'debt',
    label: 'Qarz',
    icon: 'fa-solid fa-money-bill',
    count: store.counts.debt,
    tone: 'emerald' as const,
  },
  {
    value: 'in-app',
    label: 'Ilovada',
    icon: 'fa-solid fa-mobile-screen',
    count: store.counts.inApp,
    tone: 'violet' as const,
  },
])

const list = computed(() => store.drivers.map(withTariffLine))

const allSelected = computed(
  () => list.value.length > 0 && list.value.every(d => selected.value.has(d.id))
)

const toggleOne = (id: string) => {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selected.value = next
}

const toggleAll = () => {
  if (allSelected.value) {
    selected.value = new Set()
    return
  }
  selected.value = new Set(list.value.map(d => d.id))
}

const LIMIT = 10

const queryParams = () => ({
  limit: LIMIT,
  filter: filter.value,
  subFilter: resolveDriverListSubFilterParam(filter.value, store.listSubFilter || undefined),
  tariffSlug: store.listTariffSlug || undefined,
  regionSlug: store.listRegionSlug || undefined,
  search: search.value.trim() || undefined,
})

const load = async () => {
  error.value = ''
  try {
    await Promise.all([
      store.fetchDrivers({ page: 1, ...queryParams() }),
      loadActivePollingListeners(),
    ])
    store.listHydrated = true
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Haydovchilar yuklanmadi'
  }
}

const persistScroll = () => {
  if (!import.meta.client) return
  store.listScrollY = window.scrollY || document.documentElement.scrollTop || 0
}

const restoreScroll = () => {
  if (!import.meta.client) return
  const y = store.listScrollY
  if (y <= 0) return
  const apply = () => window.scrollTo({ top: y, left: 0, behavior: 'instant' })
  apply()
  requestAnimationFrame(() => {
    apply()
    requestAnimationFrame(apply)
  })
}

usePullToRefresh(load)

const loadMore = () => store.loadMore(queryParams())

// --- Infinite scroll (IntersectionObserver) ---
const sentinel = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

let searchTimer: ReturnType<typeof setTimeout> | null = null
const skipFilterWatchLoad = ref(false)

const onListFilterApply = (value: {
  subFilter: DriverSubFilter
  tariffSlug: string
  regionSlug: string
}) => {
  store.listSubFilter = value.subFilter
  store.listTariffSlug = value.tariffSlug
  store.listRegionSlug = value.regionSlug
  selected.value = new Set()
  skipFilterWatchLoad.value = true
  if (value.subFilter) {
    store.listFilter = 'all'
  }
  skipFilterWatchLoad.value = false
  void load()
}

watch(filter, () => {
  if (skipFilterWatchLoad.value) return
  selected.value = new Set()
  load()
})
watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    selected.value = new Set()
    load()
  }, 350)
})

const onCall = (d: DriverRow) => {
  if (!d.id) return
  const target = {
    peerUserId: String(d.id),
    name: [d.firstName, d.lastName].filter(Boolean).join(' ').trim() || d.username || d.id,
    avatar: d.avatar,
    username: d.username,
    phone: d.phone,
  }
  useContactCall().promptCall(target, {
    resolve: { routeUserId: String(d.id), chatPeerUserId: String(d.id) },
    onError: (msg) => {
      error.value = msg
    },
  })
}

const openDriver = (id: string) => {
  persistScroll()
  void navigateTo(`/driver/user/${encodeURIComponent(id)}`)
}

const openBalance = (d: DriverRow) => {
  balanceTarget.value = d
  balanceOpen.value = true
}

const saveBalance = async (amount: number) => {
  if (!balanceTarget.value) return
  error.value = ''
  success.value = ''
  try {
    await store.adjustBalance(balanceTarget.value.id, amount)
    balanceOpen.value = false
    balanceTarget.value = null
    success.value = 'Balans yangilandi'
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Balans saqlanmadi'
  }
}

const onPaymentPage = () => {
  if (balanceTarget.value?.id) {
    navigateTo(`/admin/pay/${balanceTarget.value.id}`)
  } else {
    navigateTo('/admin/dashboard')
  }
}

const openTariff = async (d: DriverRow) => {
  tariffTarget.value = d
  tariffOpen.value = true
  if (!tariffStore.tariffs.length) {
    try {
      await tariffStore.fetchTariffs()
    } catch {
      /* ignore */
    }
  }
}

const saveTariff = async (payload: { tariffId: string; deductFromBalance: boolean }) => {
  if (!tariffTarget.value) return
  error.value = ''
  success.value = ''
  try {
    await store.assignTariff(tariffTarget.value.id, payload.tariffId, {
      deductFromBalance: payload.deductFromBalance,
    })
    tariffOpen.value = false
    tariffTarget.value = null
    success.value = 'Tarif yangilandi (eski muddat tozalandi)'
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Tarif biriktirilmadi'
  }
}

const openSingleMessage = (d: DriverRow) => {
  error.value = ''
  openSupportChatInstant({
    driverUserId: d.id,
    name: d.name || 'Haydovchi',
    avatar: d.avatar,
  })
}

const openBulkMessage = () => {
  if (!selected.value.size) return
  messageIds.value = [...selected.value]
  messageOpen.value = true
}

const sendMessages = async (text: string) => {
  error.value = ''
  success.value = ''
  try {
    const res = await store.sendMessage(messageIds.value, text)
    messageOpen.value = false
    const sent = res.data?.sent ?? 0
    const failed = res.data?.failed ?? 0
    if (failed && sent) {
      success.value = `${sent} ta yuborildi, ${failed} ta muvaffaqiyatsiz`
    } else if (failed) {
      error.value = res.data?.results?.[0]?.error || 'Xabar yuborilmadi'
    } else {
      success.value = `${sent} ta xabar yuborildi`
    }
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Xabar yuborilmadi'
  }
}

const formatDebt = (balance: number) =>
  Math.abs(Math.round(Number(balance) || 0)).toLocaleString('ru-RU')

const onClearDebt = (d: DriverRow) => {
  if ((d.balance ?? 0) >= 0 || clearingDebtId.value) return
  clearDebtTarget.value = d
  clearDebtOpen.value = true
}

const confirmClearDebt = async () => {
  const d = clearDebtTarget.value
  if (!d || clearingDebtId.value) return
  error.value = ''
  success.value = ''
  clearingDebtId.value = d.id
  try {
    await store.clearDebt(d.id)
    success.value = `${d.name} — qarz uzildi, balans 0`
    clearDebtOpen.value = false
    clearDebtTarget.value = null
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Qarz uzilmadi'
  } finally {
    clearingDebtId.value = ''
  }
}

const onStopPolling = (d: DriverRow) => {
  if (!d.listenPollingActive || stoppingPollingId.value) return
  stopPollingTarget.value = d
  stopPollingOpen.value = true
}

const confirmStopPolling = async () => {
  const d = stopPollingTarget.value
  if (!d || stoppingPollingId.value) return
  error.value = ''
  success.value = ''
  stoppingPollingId.value = d.id
  try {
    await store.stopListenPolling(d.id)
    pollingByUserId.value.delete(d.id)
    pollingByUserId.value = new Map(pollingByUserId.value)
    success.value = `${d.name} — polling to'xtatildi`
    stopPollingOpen.value = false
    stopPollingTarget.value = null
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'To\'xtatilmadi'
  } finally {
    stoppingPollingId.value = ''
  }
}

const onBlock = (d: DriverRow) => {
  blockTarget.value = d
  blockOpen.value = true
}

const confirmBlock = async () => {
  if (!blockTarget.value) return
  error.value = ''
  success.value = ''
  try {
    const nextActive = !blockTarget.value.active
    await store.setActive(blockTarget.value.id, nextActive)
    success.value = nextActive ? 'Haydovchi faollashtirildi' : 'Haydovchi bloklandi'
    blockTarget.value = null
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Amal bajarilmadi'
  }
}

onMounted(() => {
  const needsFreshList =
    !store.drivers.length ||
    !!store.listSubFilter ||
    !!store.listTariffSlug ||
    !!store.listRegionSlug
  if (needsFreshList) {
    void load()
  } else {
    nextTick(() => restoreScroll())
  }
  tariffStore.fetchTariffs('driver').catch(() => {})
  void loadRegionTitles()

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) loadMore()
    },
    { rootMargin: '200px' }
  )
  if (sentinel.value) observer.observe(sentinel.value)
})

onActivated(() => {
  restoreScroll()
  setTimeout(restoreScroll, 50)
})

onDeactivated(() => {
  persistScroll()
})

watch(sentinel, (el) => {
  if (observer && el) observer.observe(el)
})

onBeforeUnmount(() => {
  persistScroll()
  if (observer) observer.disconnect()
  if (searchTimer) clearTimeout(searchTimer)
})
</script>
