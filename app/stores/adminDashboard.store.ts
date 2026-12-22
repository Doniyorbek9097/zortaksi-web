import { defineStore } from 'pinia'

export interface IncomeBlock {
  amount: number
  payments: number
  total: number
  /** Birinchi to'lovdan bugungi kungacha kalendar kun */
  totalDays?: number
  clickAmount?: number
  clickPayments?: number
  cardAmount?: number
  cardPayments?: number
  /** Restart dan keyingi davr (asosiy summa — jami) */
  clickPeriodAmount?: number
  clickPeriodPayments?: number
  cardPeriodAmount?: number
  cardPeriodPayments?: number
  clickResetAt?: string | null
  cardResetAt?: string | null
}

export interface DataRow {
  label: string
  amount: number
  count: number
}

export interface ChartMonth {
  label: string
  payments: number
  amount: number
  newDrivers: number
}

export interface RegionIncomeSeries {
  slug: string
  title: string
  amounts: number[]
  payments?: number[]
  count?: number
  active?: number
  totalIncome?: number
  totalIncomePayments?: number
}

export interface RegionIncomeChart {
  labels: string[]
  months?: { label: string; detail?: string }[]
  regions: RegionIncomeSeries[]
}

export interface TariffStatItem {
  tariffId?: string | null
  title: string
  count: number
  amount: number
  expireDays?: number | null
}

export interface TariffStatsBlock {
  month: TariffStatItem[]
  total: TariffStatItem[]
}

export interface DashboardGrowth {
  ordersTodayDelta: number
  newDriversTodayDelta: number
  monthIncomeDelta: number
  monthIncomePercent: number
  newDriversMonthDelta: number
}

export interface DashboardDriverPostDriver {
  userId: string
  campaigns: number
  activeCampaigns: number
  totalGroups: number
  sendsPerDay: number
  totalLastSent: number
  totalLastCharged: number
  totalLastFailed: number
  owner: {
    userId: string
    name: string
    phone?: string
    username?: string
    balance?: number
    avatar?: string
  }
}

export interface DashboardDriverPostsSummary {
  totalCampaigns: number
  activeCampaigns: number
  activePostDrivers?: number
  pausedCampaigns: number
  activeGroupSlots?: number
  estimatedSendsPerDay: number
  uniqueDrivers: number
  totalLastSent?: number
  totalLastFailed?: number
  totalLastCharged?: number
  topDrivers: DashboardDriverPostDriver[]
}

export interface PostKeyStats {
  activePostTariffDrivers: number
  monthIncome: { amount: number; payments: number }
}

export interface AdminDashboardData {
  monthIncome: IncomeBlock
  todayIncome?: IncomeBlock
  weekIncome?: IncomeBlock
  keyStats: {
    ordersToday: number
    newDriversToday: number
    activeDrivers: number
    debtorDrivers: number
    totalDrivers?: number
    newDrivers?: number
    visitsToday?: number
    yearIncome?: number
    ordersLastHour?: number
    ordersTotal?: number
    newOrders?: number
    tariffsCount?: number
    totalInvites?: number
    totalReferrers?: number
  }
  platform?: {
    ordersToday: number
    ordersLastHour: number
    ordersTotal: number
    newOrders: number
    totalDrivers: number
    activeDrivers: number
    tariffsCount: number
    totalInvites?: number
    totalReferrers?: number
  }
  incomeDetails: DataRow[]
  tariffSplit: DataRow[]
  tariffStats?: TariffStatsBlock
  postTariffStats?: TariffStatsBlock
  postKeyStats?: PostKeyStats
  chart: ChartMonth[]
  incomeDailyChart?: ChartMonth[]
  regionIncomeChart?: RegionIncomeChart
  growth?: DashboardGrowth
  driverPosts?: DashboardDriverPostsSummary | null
}

const CACHE_KEY = 'zt:admin-dashboard-data'

const emptyIncome = (): IncomeBlock => ({ amount: 0, payments: 0, total: 0, totalDays: 0 })

export const useAdminDashboardStore = defineStore('adminDashboard', () => {
  const data = ref<AdminDashboardData | null>(null)
  const isLoading = ref(false)
  const error = ref('')
  const hydrated = ref(false)

  const loadCached = () => {
    if (!import.meta.client) return
    try {
      const raw = sessionStorage.getItem(CACHE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as AdminDashboardData
      if (parsed && typeof parsed === 'object') {
        data.value = parsed
        hydrated.value = true
      }
    } catch {
      /* */
    }
  }

  const saveCached = () => {
    if (!import.meta.client || !data.value) return
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(data.value))
    } catch {
      /* */
    }
  }

  const resettingChannel = ref<'click' | 'card' | null>(null)

  const resetPaymentChannel = async (channel: 'click' | 'card') => {
    resettingChannel.value = channel
    error.value = ''
    try {
      const res = await useApi('/admin/dashboard/payment-channel-reset', {
        method: 'POST',
        body: { channel },
      })
      if (!res?.success) {
        throw new Error(res?.message || 'Restart bajarilmadi')
      }
      if (res.data?.monthIncome && data.value) {
        data.value = {
          ...data.value,
          monthIncome: {
            ...data.value.monthIncome,
            ...res.data.monthIncome,
          },
        }
        saveCached()
      } else {
        await fetchStats({ background: true })
      }
      return res
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } }; message?: string }
      error.value =
        err?.response?.data?.message || err?.message || 'Restart bajarilmadi'
      throw e
    } finally {
      resettingChannel.value = null
    }
  }

  const fetchStats = async (opts?: { background?: boolean }) => {
    const background = opts?.background ?? hydrated.value
    if (!background) isLoading.value = true
    error.value = ''
    try {
      const res = await useApi('/admin/dashboard')
      if (res.success) {
        data.value = res.data
        hydrated.value = true
        saveCached()
      }
      return res
    } catch (e: any) {
      error.value = e?.response?.data?.message || 'Statistika yuklanmadi'
      throw e
    } finally {
      isLoading.value = false
    }
  }

  /** UI — kesh yoki API dan ma'lumot bor */
  const isReady = computed(() => hydrated.value && data.value !== null)

  const monthIncome = computed(() => data.value?.monthIncome ?? emptyIncome())

  return {
    data,
    isLoading,
    error,
    hydrated,
    isReady,
    monthIncome,
    resettingChannel,
    loadCached,
    fetchStats,
    resetPaymentChannel,
  }
})
