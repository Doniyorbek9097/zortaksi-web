<template>
  <div class="mx-auto w-full max-w-md md:max-w-2xl lg:max-w-4xl px-4 pt-0 pb-2 space-y-5">
    <!-- Header -->
    <ProfileHeader @bonus="onBonus" />

    <ProfileInfoCard
      v-if="isLoggedIn"
      :name="user.name"
      :account-label="user.accountLabel"
      :phone="user.phone"
      :avatar="user.avatar"
      :user-id="user.userId"
      :active="user.active"
      :balance="user.balance"
      :tariff-name="user.tariffName"
      :show-billing="!isPanel"
      @topup="onTopup"
      @buy="onBuyTariff"
      @edit-display="openEditActiveAccount"
    />

    <div
      v-else
      class="rounded-2xl border border-indigo-200 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/30 dark:to-slate-900 p-4 space-y-3"
    >
      <p class="text-[13px] font-bold text-slate-700 dark:text-slate-200 leading-snug">
        Hisoblar, to'lov va xizmatlar uchun Telegram orqali ro'yxatdan o'ting.
      </p>
      <button
        type="button"
        class="w-full py-3 rounded-xl text-sm font-black text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all"
        @click="goConnect"
      >
        Ro'yxatdan o'tish / Kirish
      </button>
    </div>

    <!-- Accounts -->
    <ProfileSectionCard
      v-if="accountStore.accounts.length"
      title="Hisoblar"
      :badge="`${accountStore.accounts.length}/${accountStore.maxAccounts}`"
      no-padding
    >
      <ProfileAccountList
        :disabled="accountStore.switching"
        @select="onSelectAccount"
        @delete="requestDeleteAccount"
        @edit="openEditAccount"
      />
      <p
        v-if="switchError && accountStore.accounts.length"
        class="mx-3 mb-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-[12px] font-bold text-center"
      >
        {{ switchError }}
      </p>
      <div v-if="accountStore.accounts.length" class="p-3">
        <button
          type="button"
          class="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black text-indigo-600 dark:text-indigo-400 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-500/5 active:scale-[0.98] transition-all disabled:opacity-45 disabled:pointer-events-none"
          :disabled="accountStore.isAtAccountLimit()"
          @click="onAddAccount"
        >
          <font-awesome-icon icon="fa-solid fa-plus" />
          Yangi hisob qo'shish
        </button>
      </div>
    </ProfileSectionCard>

    <!-- Settings -->
    <ProfileSectionCard title="Sozlamalar" no-padding>
      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div class="px-4 py-3 space-y-2.5">
          <div class="grid gap-2.5 sm:grid-cols-2">
            <div>
              <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Yozuv
              </p>
              <ProfileScriptToggle v-model="script" compact />
            </div>
            <div>
              <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Mavzu
              </p>
              <ProfileThemeToggle :model-value="theme" compact @update:model-value="setTheme" />
            </div>
          </div>
        </div>

        <!-- Account migration -->
        <ProfileSettingRow
          icon="fa-solid fa-right-left"
          title="Hisobni ko'chirish"
          subtitle="Spam hisobdan yangi Telegramga"
          color="violet"
          clickable
          @click="showMigrateAccount = true"
        />

        <!-- Notification sound -->
        <ProfileSettingRow
          icon="fa-solid fa-bell"
          title="Bildirishnoma ovozi"
          :subtitle="soundOn ? 'Ovoz yoqilgan' : `Ovoz o'chirilgan`"
          color="emerald"
        >
          <template #action>
            <BaseToggleSwitch v-model="soundOn" />
          </template>
        </ProfileSettingRow>

        <!-- Media kesh (IndexedDB) -->
        <ProfileSettingRow
          icon="fa-solid fa-image"
          title="Media kesh"
          :subtitle="cacheSubtitle"
          color="slate"
          clickable
          :disabled="clearingCache"
          @click="onClearMediaCache"
        >
          <template #action>
            <span
              class="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-500/10 text-rose-500"
              :class="clearingCache ? 'opacity-50' : ''"
              title="Keshni tozalash"
            >
              <font-awesome-icon
                :icon="clearingCache ? 'fa-solid fa-spinner' : 'fa-solid fa-trash'"
                :class="clearingCache ? 'animate-spin' : ''"
              />
            </span>
          </template>
        </ProfileSettingRow>
        <p class="px-4 pb-1 text-[11px] leading-snug text-slate-400 dark:text-slate-500">
          Ovoz va rasm qurilmada saqlanadi — keyingi ochish tezroq. Login saqlanadi; brauzer «barcha ma'lumotlar» tozalasa qayta kirish kerak.
        </p>

        <!-- Contact admin -->
        <ProfileSettingRow
          icon="fa-solid fa-comments"
          title="Admin bilan bog'lanish"
          :subtitle="`@${adminUsername}`"
          color="sky"
          clickable
          @click="onContactAdmin"
        />

        <ProfileSettingRow
          icon="fa-solid fa-clipboard-list"
          title="Foydalanish shartlari"
          subtitle="Xizmatdan foydalanish qoidalari"
          color="amber"
          clickable
          @click="navigateTo('/terms')"
        />

        <ProfileSettingRow
          icon="fa-solid fa-shield-alt"
          title="Maxfiylik siyosati"
          subtitle="Ma'lumotlaringiz qanday ishlatiladi"
          color="violet"
          clickable
          @click="navigateTo('/privacy')"
        />
      </div>

      <div
        v-if="isLoggedIn"
        class="p-3 border-t border-slate-100 dark:border-slate-800"
      >
        <button
          type="button"
          class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
          :disabled="accountExitLoading"
          @click="requestLogoutActive"
        >
          <font-awesome-icon icon="fa-solid fa-right-from-bracket" />
          Hisobdan chiqish
        </button>
      </div>
    </ProfileSectionCard>

    <ProfileMigrateAccountDialog
      v-model="showMigrateAccount"
      :from-user-id="user.userId"
      @success="onAccountMigrated"
    />

    <ProfileAccountEditDialog
      v-model="showAccountEdit"
      :account="accountEditTarget"
    />

    <BaseConfirmDialog
      v-model="showAccountExitConfirm"
      title="Hisobdan chiqish"
      :message="accountExitTarget ? `${accName(accountExitTarget)} hisobdan chiqasizmi?` : ''"
      confirm-text="Ha"
      cancel-text="Bekor"
      variant="danger"
      :loading="accountExitLoading"
      :close-on-confirm="false"
      @confirm="confirmAccountExit"
    />
  </div>
</template>

<script setup lang="ts">
import type { ILocalAccount } from '~/types'
import { useAuthStore } from '~/stores/auth.store'
import { useAccountStore } from '~/stores/account.store'
import { isAdminUser, isPanelUser } from '~/utils/userRole'
import { isDriverAppAuthenticated, navigateToServiceAuth } from '~/utils/authSession'
import { usePanelShellLayout } from '~/composables/layout/usePanelShellLayout'
import { accountDisplayLabel, accountDisplayTitle } from '~/utils/accountDisplay'

definePageMeta({
  layout: 'driver',
})

usePanelShellLayout()

const authStore = useAuthStore()
const accountStore = useAccountStore()

const isLoggedIn = computed(() => isDriverAppAuthenticated())
const goConnect = () => {
  void navigateToServiceAuth('/driver/profile')
}

const { script } = useAppScript()
const { theme, setTheme } = useTheme()
const isAdmin = computed(() => isAdminUser(authStore.user))
const isPanel = computed(() => isPanelUser(authStore.user))

// --- Current user (profile info) ---
const localActiveAccount = computed(() => {
  const uid = authStore.user?.userId
  if (uid == null) return null
  return accountStore.accounts.find((a) => String(a.userId) === String(uid)) || null
})

const user = computed(() => {
  const local = localActiveAccount.value
  const apiUser = authStore.user
  const fallbackName = apiUser?.firstName || 'Foydalanuvchi'
  return {
    name: local ? accountDisplayTitle(local) : fallbackName,
    accountLabel: local ? accountDisplayLabel(local) : '',
    phone: apiUser?.phoneNumber || '',
    avatar: apiUser?.avatar,
    userId: apiUser?.userId,
    active: authStore.tariffActive,
    balance: apiUser?.balance ?? 0,
    tariffName: apiUser?.tariff?.name || 'Kunlik sinov',
  }
})

const showMigrateAccount = ref(false)

const onAccountMigrated = async () => {
  await authStore.getMe().catch(() => {})
  if (authStore.user) accountStore.ensureCurrent(authStore.user)
}

// --- Accountlar (localStorage) ---
const accName = (acc: ILocalAccount) => accountDisplayTitle(acc)

const showAccountEdit = ref(false)
const accountEditTarget = ref<ILocalAccount | null>(null)

const openEditAccount = (acc: ILocalAccount) => {
  accountEditTarget.value = acc
  showAccountEdit.value = true
}

const openEditActiveAccount = () => {
  const local = localActiveAccount.value
  if (!local) return
  openEditAccount(local)
}

const showAccountExitConfirm = ref(false)
const accountExitTarget = ref<ILocalAccount | null>(null)
const accountExitLoading = ref(false)

// --- Settings state ---
const { soundOn } = useNotifySound()
const config = useRuntimeConfig()
const adminUsername = computed(() =>
  String(config.public.adminTelegram || 'zortaksi_admin').replace(/^@/, '')
)

// --- Actions ---
const onBonus = () => {
  if (!isLoggedIn.value) return void goConnect()
  navigateTo('/driver/bonus')
}
const onTopup = () => {
  if (!isLoggedIn.value) return void goConnect()
  navigateTo('/driver/payment?tab=topup')
}
const onBuyTariff = () => {
  if (!isLoggedIn.value) return void goConnect()
  navigateTo('/driver/payment')
}

const switchError = ref('')

// Accountni almashtirish
const onSelectAccount = async (acc: ILocalAccount) => {
  if (accountStore.switching) return
  switchError.value = ''
  const target = String(acc.userId)
  const active = String(accountStore.activeUserId || '')
  if (target === active && String(authStore.user?.userId || '') === target) {
    await navigateTo(resolveHomePath(authStore.user))
    return
  }
  if (!acc.token) {
    switchError.value = 'Bu hisob sessiyasi eskirgan. Qayta login qiling (hisob qo\'shish).'
    return
  }
  const ok = await accountStore.switchAccount(target)
  if (!ok) {
    switchError.value =
      'Hisobga o\'tib bo\'lmadi. Token eskirgan bo\'lishi mumkin — «Yangi hisob qo\'shish» orqali qayta kiring.'
  }
}

const resolveCurrentAccountRow = (): ILocalAccount | null => {
  const uid = String(authStore.user?.userId || accountStore.activeUserId || '')
  if (!uid) return null
  const acc = accountStore.accounts.find((a) => String(a.userId) === uid)
  if (acc) return acc
  const u = authStore.user
  if (!u) return null
  return {
    userId: uid,
    token: '',
    firstName: u.firstName,
    lastName: u.lastName,
    username: u.username,
    phoneNumber: u.phoneNumber,
    avatar: u.avatar,
    role: u.role,
  } as ILocalAccount
}

const openAccountExitConfirm = (acc: ILocalAccount) => {
  accountExitTarget.value = acc
  showAccountExitConfirm.value = true
}

const requestLogoutActive = () => {
  const acc = resolveCurrentAccountRow()
  if (!acc) return
  openAccountExitConfirm(acc)
}

const requestDeleteAccount = (acc: ILocalAccount) => {
  openAccountExitConfirm(acc)
}

const isActiveAccountUserId = (userId: string) => {
  const uid = String(userId)
  return (
    uid === String(accountStore.activeUserId || '') ||
    uid === String(authStore.user?.userId || '')
  )
}

const confirmAccountExit = async () => {
  if (!accountExitTarget.value || accountExitLoading.value) return
  const uid = String(accountExitTarget.value.userId)
  accountExitLoading.value = true
  switchError.value = ''
  try {
    if (isActiveAccountUserId(uid)) {
      await accountStore.logoutActiveAccount()
    } else {
      await accountStore.removeAccount(uid)
    }
    showAccountExitConfirm.value = false
    accountExitTarget.value = null
  } catch {
    switchError.value = 'Chiqish amalga oshmadi. Qayta urinib ko\'ring.'
  } finally {
    accountExitLoading.value = false
  }
}

const onAddAccount = () => {
  if (!isLoggedIn.value) {
    void goConnect()
    return
  }
  if (accountStore.isAtAccountLimit()) {
    switchError.value = accountStore.accountLimitMessage()
    return
  }
  void navigateTo('/driver/accounts/add')
}

const onContactAdmin = () => {
  if (import.meta.client) window.open(`https://t.me/${adminUsername.value}`, '_blank')
}

// --- Media IndexedDB kesh ---
const { clearDeviceCache, getCacheStats } = useChatMedia()
const clearingCache = ref(false)
const cacheInfo = ref({ count: 0, bytes: 0 })

const formatBytes = (n: number) => {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

const cacheSubtitle = computed(() => {
  if (clearingCache.value) return 'Tozalanmoqda...'
  if (!cacheInfo.value.count) return 'Ovoz va rasmlar IndexedDB da'
  return `${cacheInfo.value.count} ta fayl · ${formatBytes(cacheInfo.value.bytes)}`
})

const refreshCacheStats = async () => {
  if (!import.meta.client) return
  cacheInfo.value = await getCacheStats()
}

const onClearMediaCache = async () => {
  if (clearingCache.value) return
  clearingCache.value = true
  try {
    await clearDeviceCache()
    cacheInfo.value = { count: 0, bytes: 0 }
    await refreshCacheStats()
  } catch (e) {
    console.error('Kesh tozalash xato:', e)
  } finally {
    clearingCache.value = false
  }
}

onMounted(async () => {
  accountStore.load()
  await accountStore.syncFromStorage()
  if (!authStore.user) {
    try { await authStore.getMe() } catch { /* */ }
  }
  if (authStore.user && accountStore.accounts.length) {
    accountStore.ensureCurrent(authStore.user)
  }
  void refreshCacheStats()
})

usePullToRefresh(async () => {
  await authStore.getMe().catch(() => {})
  accountStore.load()
  await accountStore.syncFromStorage()
  if (authStore.user && accountStore.accounts.length) {
    accountStore.ensureCurrent(authStore.user)
  }
  await refreshCacheStats()
})
</script>
