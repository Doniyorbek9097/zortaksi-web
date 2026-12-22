<template>
  <div class="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-4xl px-4 pt-0 pb-2 space-y-4">
    <AdminHeader action-button="download" @download="onDownloadApp" @bonus="onBonus" />

    <!-- Salomlashish va vaqt -->
    <div
      class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-900/80"
    >
      <div
        class="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 shadow-sm"
        :class="isNight ? 'bg-indigo-500 text-white' : 'bg-amber-400 text-white'"
      >
        <font-awesome-icon :icon="isNight ? 'fa-solid fa-moon' : 'fa-solid fa-sun'" />
      </div>
      <div class="min-w-0">
        <p class="text-[13px] font-black text-slate-800 dark:text-slate-100 truncate">
        {{ greeting }}, {{ firstName }}!
      </p>
        <p class="text-[13px] font-bold tabular-nums text-slate-600 dark:text-slate-300 truncate">
          {{ liveDateTimeLabel }}
        </p>
      </div>
    </div>

      <AdminIncomeCard
        :amount="monthIncome.amount"
        :payments="monthIncome.payments"
        :total="monthIncome.total"
      :total-days="monthIncome.totalDays"
      :change-percent="growth?.monthIncomePercent"
      :today-amount="todayIncome.amount"
      :today-payments="todayIncome.payments"
      :week-amount="weekIncome.amount"
      :week-payments="weekIncome.payments"
      :click-amount="monthIncome.clickAmount ?? 0"
      :click-payments="monthIncome.clickPayments ?? 0"
      :click-period-amount="monthIncome.clickPeriodAmount ?? 0"
      :click-period-payments="monthIncome.clickPeriodPayments ?? 0"
      :card-amount="monthIncome.cardAmount ?? 0"
      :card-payments="monthIncome.cardPayments ?? 0"
      :card-period-amount="monthIncome.cardPeriodAmount ?? 0"
      :card-period-payments="monthIncome.cardPeriodPayments ?? 0"
      :click-reset-at="monthIncome.clickResetAt"
      :card-reset-at="monthIncome.cardResetAt"
      :resetting-channel="store.resettingChannel"
      @reset-channel="onPaymentChannelResetRequest"
    />

    <BaseConfirmDialog
      v-model="paymentResetDialogOpen"
      title="Hisobni qayta boshlash"
      :message="paymentResetDialogMessage"
      confirm-text="Restart"
      cancel-text="Bekor"
      variant="warning"
      :loading="!!store.resettingChannel"
      :close-on-confirm="false"
      @confirm="onPaymentChannelResetConfirm"
      @cancel="onPaymentChannelResetCancel"
      />

      <p v-if="store.error" class="text-center text-[12px] font-bold text-red-500">
        {{ store.error }}
      </p>

    <!-- Boshqaruv -->
    <AdminSectionCard
      title="Boshqaruv"
      icon="fa-solid fa-house"
      icon-tone="sky"
      no-padding
    >
      <div class="grid grid-cols-2 gap-1.5 p-2.5">
        <AdminNavGridItem
          v-for="nav in navItems"
          :key="nav.title"
          :title="nav.title"
          :icon="nav.icon"
          :tone="nav.tone"
          @click="navigateTo(nav.to)"
        />
      </div>
    </AdminSectionCard>

    <AdminServerResourceStats
      :stats="serverStats"
      :loading="serverResourcesLoading"
      :maintaining="serverMaintaining"
      :maintenance-message="serverMaintenanceMessage"
      :error="serverResourcesError"
      @maintenance="onServerMaintenance"
    />

    <!-- Auto e'lon (qisqa) -->
    <AdminSectionCard
      v-if="driverPosts || postKeyStats"
      title="Auto e'lon"
      icon="fa-solid fa-bullhorn"
      icon-tone="amber"
    >
      <template #action>
        <button
          type="button"
          class="text-[10px] font-black uppercase tracking-wide text-amber-600 dark:text-amber-400 px-2 py-1 rounded-lg border border-amber-200/70 dark:border-amber-800/50 active:scale-95"
          @click="navigateTo('/admin/driver-posts')"
        >
          Batafsil
        </button>
      </template>

      <div class="p-2.5 space-y-2">
        <div class="grid grid-cols-3 gap-1.5">
          <AdminStatChip
            :value="driverPosts?.activeCampaigns ?? 0"
            label="Faol"
            icon="fa-solid fa-play"
            tone="green"
          />
          <AdminStatChip
            :value="driverPosts?.estimatedSendsPerDay ?? 0"
            label="Yub/kun"
            icon="fa-solid fa-paper-plane"
            tone="sky"
          />
          <AdminStatChip
            :value="postKeyStats?.activePostTariffDrivers ?? 0"
            label="E'lon tarif"
            icon="fa-solid fa-tags"
            tone="violet"
          />
        </div>

        <div
          v-if="driverPosts"
          class="grid grid-cols-3 gap-1 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 px-2 py-1.5"
        >
          <div class="text-center">
            <p class="text-[12px] font-black tabular-nums text-slate-800 dark:text-slate-100">
              {{ formatStat(driverPosts.totalLastSent) }}
            </p>
            <p class="text-[7px] font-bold text-slate-400 uppercase">Yuborilgan</p>
          </div>
          <div class="text-center border-x border-slate-200/80 dark:border-slate-800">
            <p class="text-[12px] font-black tabular-nums text-emerald-600">
              {{ formatStat(driverPosts.totalLastCharged) }}
            </p>
            <p class="text-[7px] font-bold text-slate-400 uppercase">Hisob</p>
          </div>
          <div class="text-center">
            <p class="text-[12px] font-black tabular-nums text-red-500">
              {{ formatStat(driverPosts.totalLastFailed) }}
            </p>
            <p class="text-[7px] font-bold text-slate-400 uppercase">Xato</p>
          </div>
        </div>
      </div>
    </AdminSectionCard>

    <!-- Jonli statistika -->
    <section
      class="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      <div
        class="px-3 py-2 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-cyan-50/50 to-emerald-50/40 dark:from-sky-950/25 dark:via-cyan-950/15 dark:to-emerald-950/15"
      >
        <div class="flex items-center gap-2 min-w-0">
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center text-white text-xs shadow-sm shrink-0"
          >
            <font-awesome-icon icon="fa-solid fa-signal" />
          </div>
          <div class="min-w-0">
            <p class="text-[12px] font-black text-slate-800 dark:text-slate-100 leading-tight">
              Jonli statistika
            </p>
            <p class="text-[9px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
              Real vaqt ko'rsatkichlari
            </p>
          </div>
        </div>
      </div>

      <div class="p-2.5">
        <div v-if="store.isLoading && !store.isReady" class="grid grid-cols-2 gap-1.5">
          <div
            v-for="n in 6"
            :key="n"
            class="h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"
          />
        </div>

        <div v-else class="grid grid-cols-2 gap-1.5">
          <AdminStatHero
            :value="heroStats.orders"
            label="Buyurtma (bugun)"
            icon="fa-solid fa-clipboard-list"
            tone="sky"
            :change="growth?.ordersTodayDelta"
          />
          <AdminStatHero
            :value="heroStats.active"
            label="Faol haydovchi"
            icon="fa-solid fa-user-check"
            tone="emerald"
          />
          <AdminStatChip
            :value="chipStats.newToday"
            label="Yangi (bugun)"
            icon="fa-solid fa-user-plus"
            tone="green"
            :change="growth?.newDriversTodayDelta"
          />
          <AdminStatChip
            :value="chipStats.total"
            label="Jami haydovchi"
            icon="fa-solid fa-users"
            tone="violet"
            :change="growth?.newDriversMonthDelta"
          />
          <AdminStatChip
            :value="chipStats.debtors"
            label="Qarzdor"
            icon="fa-solid fa-circle-exclamation"
            tone="rose"
          />
          <AdminStatChip
            :value="chipStats.visits"
            label="Tashrif (bugun)"
            icon="fa-solid fa-eye"
            tone="sky"
          />
        </div>
      </div>
    </section>

    <!-- Guruhlar daromadi -->
    <AdminSectionCard
      title="Guruhlar daromadi"
      icon="fa-solid fa-coins"
      icon-tone="emerald"
      header-subtitle="Oylik trend"
    >
      <AdminRegionIncomeTrendChart :chart="regionIncomeChart" />
    </AdminSectionCard>

    <!-- 7 kunlik daromad -->
    <AdminSectionCard
      title="7 kunlik daromad"
      icon="fa-solid fa-chart-line"
      icon-tone="emerald"
    >
      <AdminMonthlyTrendChart
        :items="incomeDailyItems"
        value-mode="amount"
        selected-title="Kun"
      />
    </AdminSectionCard>

    <!-- Oylik trend — 7 kunlikdan keyin -->
    <AdminSectionCard
      title="Oylik trend"
      icon="fa-solid fa-chart-line"
      icon-tone="sky"
    >
      <template #action>
        <AdminSegmentTabs v-model="chartTab" :tabs="chartTabs" />
      </template>
      <AdminMonthlyTrendChart
        :items="chartItems"
        :value-mode="chartTab === 'amount' ? 'amount' : 'number'"
        :selected-title="chartSelectedTitle"
      />
      </AdminSectionCard>

    <!-- Tariflar -->
    <AdminSectionCard
      title="Buyurtma tariflari (TOP)"
      icon="fa-solid fa-tags"
      icon-tone="violet"
    >
      <template #action>
        <AdminSegmentTabs v-model="tariffTab" :tabs="tariffTabs" />
    </template>
      <AdminTariffRankGrid :items="tariffStatsItems" />
    </AdminSectionCard>

    <!-- Guruh taklifi TOP 10 -->
    <DashboardGroupInviteLeaderboardCard
      admin-mode
      :show-me="false"
      :show-join-button="false"
      :data="groupInviteLeaderboard"
      :loading="groupInviteLoading"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * Admin asosiy sahifa — daromad, statistika, trend grafiklar.
 */
import { useAdminDashboardStore } from '~/stores/adminDashboard.store'
import { useAuthStore } from '~/stores/auth.store'
import { useAccountStore } from '~/stores/account.store'
import { useAdminDashboardStats } from '~/composables/dashboard/useAdminDashboardStats'
import { useAdminChartData } from '~/composables/dashboard/useAdminChartData'
import { useGroupInviteLeaderboard } from '~/composables/dashboard/useGroupInviteLeaderboard'
import { useServerResources } from '~/composables/dashboard/useServerResources'
definePageMeta({ layout: 'admin' })

const store = useAdminDashboardStore()
const authStore = useAuthStore()

const firstName = computed(() => authStore.user?.firstName || 'Admin')
const { liveDateTimeLabel, greeting, isNight } = useLiveDateTime()

const {
  monthIncome,
  todayIncome,
  weekIncome,
  growth,
  driverPosts,
  postKeyStats,
  regionIncomeChart,
  navItems,
  heroStats,
  chipStats,
  tariffTab,
  tariffTabs,
  tariffStatsItems,
} = useAdminDashboardStats(store)

const formatStat = (n?: number) => (n ?? 0).toLocaleString('ru-RU')

const {
  chartTab,
  chartTabs,
  chartSelectedTitle,
  chartItems,
  incomeDailyItems,
} = useAdminChartData(store)

const {
  stats: serverStats,
  loading: serverResourcesLoading,
  maintaining: serverMaintaining,
  maintenanceMessage: serverMaintenanceMessage,
  error: serverResourcesError,
  refresh: refreshServerResources,
  runMaintenance: runServerMaintenance,
} = useServerResources(3000)

const onServerMaintenance = async () => {
  try {
    await runServerMaintenance()
  } catch {
    /* xato composable ichida */
  }
}

const {
  data: groupInviteLeaderboard,
  loading: groupInviteLoading,
  hydrateFromCache: hydrateGroupInvite,
  fetchLeaderboard: fetchGroupInviteLeaderboard,
} = useGroupInviteLeaderboard({
  cacheKey: 'zt:admin-group-invite-lb',
})

const paymentResetDialogOpen = ref(false)
const paymentResetPending = ref<'click' | 'card' | null>(null)

const paymentResetDialogMessage = computed(() => {
  if (paymentResetPending.value === 'click') {
    return (
      "Click uchun «Restart dan» hisobi 0 dan boshlanadi.\n" +
      "Umumiy jami summa o'zgarmaydi. Davom etasizmi?"
    )
  }
  if (paymentResetPending.value === 'card') {
    return (
      "Card uchun «Restart dan» hisobi 0 dan boshlanadi.\n" +
      "Umumiy jami summa o'zgarmaydi. Davom etasizmi?"
    )
  }
  return ''
})

const onPaymentChannelResetRequest = (channel: 'click' | 'card') => {
  paymentResetPending.value = channel
  paymentResetDialogOpen.value = true
}

const onPaymentChannelResetCancel = () => {
  paymentResetDialogOpen.value = false
  paymentResetPending.value = null
}

const onPaymentChannelResetConfirm = async () => {
  const channel = paymentResetPending.value
  if (!channel || store.resettingChannel) return
  try {
    await store.resetPaymentChannel(channel)
    paymentResetDialogOpen.value = false
    paymentResetPending.value = null
  } catch {
    /* xato store.error da */
  }
}

const { openAppInstall } = useAppInstallAction()
const onDownloadApp = () => openAppInstall()
const onBonus = () => navigateTo('/admin/bonus')

usePullToRefresh(async () => {
  await Promise.all([
    store.fetchStats().catch(() => {}),
    refreshServerResources().catch(() => {}),
    fetchGroupInviteLeaderboard({ background: true }),
    authStore.getMe().catch(() => {}),
  ])
})

onMounted(() => {
  store.loadCached()
  hydrateGroupInvite()
  void store.fetchStats({ background: store.isReady })
  void fetchGroupInviteLeaderboard({ background: !!groupInviteLeaderboard.value })

  try {
    const accountStore = useAccountStore()
    accountStore.load()
    if (authStore.user) accountStore.ensureCurrent(authStore.user)
  } catch {
    /* */
  }
})
</script>
