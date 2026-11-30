<template>
  <AuthSessionGate>
    <ProfileTelegramProfileShell
      :profile="displayProfile"
      :photo-urls="photoUrls"
      :loading="loading"
      :refreshing="refreshing"
      :error="error"
      :tel-href="telHref"
      @back="goBack"
      @message="openChat"
      @call="onCall"
    >
      <template v-if="driver" #extra>
        <section
          v-if="driver.active !== undefined"
          class="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 items-center"
        >
          <span
            class="inline-flex px-2.5 py-1 rounded-full text-[10px] font-black border"
            :class="driver.active
              ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50'
              : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/50'"
          >
            {{ driver.active ? 'Faol' : 'Faol emas' }}
          </span>
          <span
            v-if="driver.listenGroups"
            class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-black border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50"
          >
            Tinglovchi
          </span>
          <p v-if="isAdmin" class="ml-auto text-lg font-black text-sky-500">
            {{ formatMoney(driver.balance) }} so'm
          </p>
        </section>

        <DashboardTariffLimitsCard
          :order="orderTariffSlice"
          :post="postTariffSlice"
          :order-active="tariffCard.active"
          :post-active="postTariffCard.active"
          :show-buy-order="isAdmin"
          :show-buy-post="isAdmin"
          @buy-order="openTariff"
          @buy-post="openPostTariff"
        />

        <DriverProfileInfoGrid
          :assigned-group-title="driver.assignedGroupTitle"
          :region-title="driver.regionTitle"
          :region-slug="driver.regionSlug"
          :registered-at="driver.registeredAt"
          :created-at="driver.createdAt"
          :group-invite-count="driver.groupInviteCount"
          :app-invite-count="driver.appInviteCount"
          :invite-groups="driver.inviteGroups"
        />

        <section
          v-if="isAdmin"
          class="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div>
            <h2 class="text-sm font-black text-slate-900 dark:text-white">Tinglovchi nomi</h2>
            <p class="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
              Ixtiyoriy — buyurtmalar filtrida va bot guruhda ko'rsatish uchun
            </p>
          </div>
          <input
            v-model="listenerDisplayName"
            type="text"
            maxlength="120"
            placeholder="Masalan: Namangan Toshkent"
            class="w-full px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400 dark:focus:border-amber-500/60"
          >
          <button
            type="button"
            class="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.98] transition-all disabled:opacity-50"
            :disabled="store.isSaving"
            @click="saveListenerDisplayName"
          >
            <font-awesome-icon icon="fa-solid fa-floppy-disk" />
            Nomni saqlash
          </button>
        </section>

        <template v-if="isAdmin">
          <section class="grid grid-cols-1 gap-2">
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-sky-500 hover:bg-sky-600 shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all"
              @click="navigateTo(`/admin/pay/${encodeURIComponent(driver.id)}`)"
            >
              <font-awesome-icon icon="fa-solid fa-wallet" />
              Hisobni to'ldirish
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-teal-600 hover:bg-teal-700 shadow-lg shadow-teal-500/25 active:scale-[0.98] transition-all"
              @click="groupsListOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-users" />
              Guruhlari
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/25 active:scale-[0.98] transition-all"
              @click="groupsJoinOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-user-plus" />
              Guruh qo'shish
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-500/25 active:scale-[0.98] transition-all"
              @click="listenConfigOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-headset" />
              Guruhlarni tinglash
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-500/25 active:scale-[0.98] transition-all"
              @click="limitOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-clock" />
              Limit berish (kun/soat)
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-500/25 active:scale-[0.98] transition-all"
              @click="openTariff"
            >
              <font-awesome-icon icon="fa-solid fa-key" />
              Buyurtma tarifi
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all"
              @click="openPostTariff"
            >
              <font-awesome-icon icon="fa-solid fa-bullhorn" />
              E'lon tarifi
            </button>
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-black text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25 active:scale-[0.98] transition-all"
              @click="deleteOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-trash" />
              Hisobni o'chirish
            </button>
          </section>

          <section class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-[12px] font-black bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 active:scale-95 transition-all"
              @click="balanceOpen = true"
            >
              <font-awesome-icon icon="fa-solid fa-coins" />
              Balans
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-[12px] font-black active:scale-95 transition-all border"
              :class="driver.active
                ? 'bg-red-500/10 text-red-500 border-red-500/20'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'"
              @click="blockOpen = true"
            >
              <font-awesome-icon :icon="driver.active ? 'fa-solid fa-ban' : 'fa-solid fa-circle-check'" />
              {{ driver.active ? 'Blok' : 'Faollashtir' }}
            </button>
            <button
              type="button"
              class="col-span-2 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-[12px] font-black active:scale-95 transition-all border disabled:opacity-50"
              :class="driver.listenGroups
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25'
                : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20'"
              :disabled="store.isSaving"
              @click="toggleListenGroups"
            >
              <font-awesome-icon icon="fa-solid fa-headset" />
              {{ driver.listenGroups ? "Guruh tinglashni o'chirish" : 'Guruh tinglashni yoqish' }}
            </button>
          </section>

          <DriverPaymentHistoryList
            v-if="paymentsApiPath"
            :api-path="paymentsApiPath"
            deletable
            subtitle="Shu haydovchi bo'yicha"
          />
        </template>

        <p v-if="success" class="text-center text-[12px] font-bold text-emerald-500">{{ success }}</p>
      </template>
    </ProfileTelegramProfileShell>

    <AdminDriversBalanceDialog
      v-if="isAdmin && driver"
      v-model="balanceOpen"
      :name="driver.name || ''"
      :balance="driver.balance ?? 0"
      :loading="store.isSaving"
      @confirm="saveBalance"
      @payment="onPaymentPage"
    />

    <AdminDriversTariffDialog
      v-if="isAdmin"
      v-model="tariffOpen"
      :balance="driver?.balance ?? 0"
      :tariffs="buyurtmaTariffsForAdmin"
      :loading="store.isSaving"
      @confirm="saveTariff"
    />

    <AdminDriversTariffDialog
      v-if="isAdmin"
      v-model="postTariffOpen"
      :balance="driver?.balance ?? 0"
      :tariffs="postTariffsForAdmin"
      :loading="store.isSaving"
      @confirm="savePostTariff"
    />

    <AdminDriversLimitDialog
      v-if="isAdmin && driver"
      v-model="limitOpen"
      :name="driver.name || ''"
      :loading="store.isSaving"
      @confirm="saveLimit"
    />

    <BaseConfirmDialog
      v-if="isAdmin && driver"
      v-model="blockOpen"
      :title="driver.active ? 'Bloklash' : 'Blokdan chiqarish'"
      :message="driver.active
        ? `«${driver.name}» ni bloklamoqchimisiz?`
        : `«${driver.name}» ni faollashtirmoqchimisiz?`"
      :confirm-text="driver.active ? 'Blokla' : 'Faollashtir'"
      cancel-text="Bekor"
      :variant="driver.active ? 'danger' : 'success'"
      :loading="store.isSaving"
      @confirm="confirmBlock"
    />

    <AdminDriversGroupsListDialog
      v-if="isAdmin && driver"
      v-model="groupsListOpen"
      :user-id="driver.id"
      @auto-post-started="onDriverAutoPostStarted"
    />

    <AdminDriversGroupsJoinDialog
      v-if="isAdmin && driver"
      v-model="groupsJoinOpen"
      :user-id="driver.id"
    />

    <AdminDriversListenConfigDialog
      v-if="isAdmin && driver"
      v-model="listenConfigOpen"
      :user-id="driver.id"
      @saved="onListenConfigSaved"
    />

    <BaseConfirmDialog
      v-if="isAdmin && driver"
      v-model="deleteOpen"
      title="Hisobni o'chirish"
      description="Qaytarib bo'lmaydi"
      :message="`«${driver.name}» hisobi, chatlar, to'lovlar va barcha bog'liq ma'lumotlar o'chiriladi. Davom etasizmi?`"
      confirm-text="O'chirish"
      cancel-text="Bekor"
      variant="danger"
      :loading="deleting"
      :close-on-confirm="false"
      @confirm="confirmDelete"
    />
  </AuthSessionGate>
</template>

<script setup lang="ts">
import { useDriverStore } from '~/stores/driver.store'
import { useDriverProfilePage } from '~/composables/useDriverProfilePage'
import { tariffMatchesListKind } from '~/utils/tariffServices'

definePageMeta({ layout: false })

const store = useDriverStore()

const {
  isAdmin,
  displayProfile,
  photoUrls,
  loading,
  refreshing,
  error,
  success,
  driver,
  paymentsApiPath,
  telHref,
  tariffCard,
  postTariffCard,
  balanceOpen,
  tariffOpen,
  postTariffOpen,
  limitOpen,
  listenerDisplayName,
  blockOpen,
  deleteOpen,
  deleting,
  groupsListOpen,
  groupsJoinOpen,
  listenConfigOpen,
  tariffStore,
  formatMoney,
  goBack,
  openChat,
  onCall,
  saveBalance,
  onPaymentPage,
  openTariff,
  openPostTariff,
  savePostTariff,
  saveTariff,
  saveLimit,
  saveListenerDisplayName,
  confirmBlock,
  toggleListenGroups,
  confirmDelete,
  onDriverAutoPostStarted,
  onListenConfigSaved,
} = useDriverProfilePage()

const buyurtmaTariffsForAdmin = computed(() =>
  tariffStore.tariffs.filter((t) => tariffMatchesListKind(t, 'driver'))
)
const postTariffsForAdmin = computed(() =>
  tariffStore.tariffs.filter((t) => tariffMatchesListKind(t, 'driver_post'))
)

const orderTariffSlice = computed(() => ({
  name: tariffCard.value.name,
  startDate: tariffCard.value.startDate,
  endDate: tariffCard.value.endDate,
  startedAt: tariffCard.value.startedAt,
  expireAt: tariffCard.value.expireAt,
  expireDays: tariffCard.value.expireDays,
}))

const postTariffSlice = computed(() => ({
  name: postTariffCard.value.name,
  startDate: postTariffCard.value.startDate,
  endDate: postTariffCard.value.endDate,
  startedAt: postTariffCard.value.startedAt,
  expireAt: postTariffCard.value.expireAt,
  expireDays: postTariffCard.value.expireDays,
}))
</script>
