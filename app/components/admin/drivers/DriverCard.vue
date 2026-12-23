<template>
  <article
    class="rounded-2xl p-3 bg-white dark:bg-slate-900 border shadow-sm transition-colors"
    :class="selected
      ? 'border-amber-400/80 dark:border-amber-500/60'
      : 'border-slate-200 dark:border-slate-800'"
  >
    <!-- Yuqori qator: checkbox + avatar + info -->
    <div class="flex items-start gap-2.5">
      <button
        type="button"
        class="mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors"
        :class="selected
          ? 'border-sky-500 bg-sky-500 text-white'
          : 'border-slate-300 dark:border-slate-600'"
        aria-label="Belgilash"
        @click="$emit('toggle')"
      >
        <font-awesome-icon v-if="selected" icon="fa-solid fa-check" class="text-[9px]" />
      </button>

      <ProfileAvatar
        :name="name"
        :src="avatar"
        :user-id="userId"
        size="md"
        shape="rounded"
      />

      <div class="flex-1 min-w-0">
        <p
          class="text-sm font-black text-slate-900 dark:text-white truncate cursor-pointer hover:text-sky-600 dark:hover:text-sky-400"
          @click.stop="$emit('open')"
        >
          {{ name }}
        </p>
        <p class="text-[12px] font-medium text-slate-400 dark:text-slate-500 truncate">
          {{ phone }}
        </p>
        <p
          v-if="userId"
          class="text-[11px] font-mono font-semibold text-slate-400 dark:text-slate-500 truncate"
        >
          ID {{ userId }}
        </p>
        <p
          v-if="registeredAt"
          class="text-[10px] font-semibold text-slate-400 dark:text-slate-500"
        >
          Ro'yxat: {{ registeredAt }}
        </p>
        <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black"
            :class="active
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-slate-200/80 dark:bg-slate-700 text-slate-500'"
          >
            {{ active ? 'Faol' : 'Nofaol' }}
          </span>
          <span
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black"
            :class="listenGroups
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
              : 'bg-slate-200/80 dark:bg-slate-700 text-slate-500'"
          >
            {{ listenGroups ? 'Tinglovchi' : 'Tinglamaydi' }}
          </span>
          <span
            v-if="listenPollingActive"
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-500/15 text-sky-700 dark:text-sky-300"
          >
            Polling
          </span>
          <span
            class="text-[12px] font-black"
            :class="isDebtor ? 'text-rose-500' : 'text-sky-500'"
          >
            {{ formattedBalance }} so'm
          </span>
        </div>
        <div
          v-if="listenPollingActive"
          class="mt-1.5 flex flex-wrap items-center gap-1.5"
        >
          <span
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          >
            {{ listenPollingGroupCount }} guruh tinglanmoqda
          </span>
          <span
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-300 truncate max-w-full"
          >
            {{ listenPollingRegionTitle || listenPollingRegionSlug || 'Hudud' }}
          </span>
        </div>
        <p
          v-if="tariffLine"
          class="mt-1 text-[11px] font-semibold text-amber-600/90 dark:text-amber-400/90 truncate"
        >
          {{ tariffLine }}
        </p>
      </div>
    </div>

    <!-- Asosiy amallar -->
    <div class="mt-3 grid grid-cols-2 gap-2">
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-black bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 active:scale-95 transition-all"
        @click="$emit('message')"
      >
        <font-awesome-icon icon="fa-solid fa-comments" />
        Xabar yozish
      </button>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 active:scale-95 transition-all"
        @click="$emit('call')"
      >
        <font-awesome-icon icon="fa-solid fa-phone" />
        Telefon qilish
      </button>
    </div>

    <!-- Boshqaruv amallari -->
    <div class="mt-2 grid grid-cols-3 gap-2">
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-black bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 active:scale-95 transition-all"
        @click="$emit('balance')"
      >
        <font-awesome-icon icon="fa-solid fa-wallet" />
        Balans
      </button>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-black bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 active:scale-95 transition-all"
        @click="$emit('tariff')"
      >
        <font-awesome-icon icon="fa-solid fa-key" />
        Tarif
      </button>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-black active:scale-95 transition-all border"
        :class="active
          ? 'bg-red-500/10 text-red-500 border-red-500/20'
          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'"
        @click="$emit('block')"
      >
        <font-awesome-icon :icon="active ? 'fa-solid fa-ban' : 'fa-solid fa-circle-check'" />
        {{ active ? 'Blok' : 'Faollashtir' }}
      </button>
    </div>

    <button
      v-if="isDebtor"
      type="button"
      class="mt-2 w-full py-2.5 rounded-xl text-[12px] font-black text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-50"
      :disabled="clearingDebt"
      @click="$emit('clear-debt')"
    >
      <font-awesome-icon
        v-if="clearingDebt"
        icon="fa-solid fa-spinner"
        class="animate-spin mr-1"
      />
      <font-awesome-icon v-else icon="fa-solid fa-hand-holding-heart" class="mr-1" />
      Qarzni uzish
    </button>

    <button
      v-if="listenPollingActive"
      type="button"
      class="mt-2 w-full py-2.5 rounded-xl text-[12px] font-black text-white bg-rose-500 hover:bg-rose-600 active:scale-[0.98] transition-all disabled:opacity-50"
      :disabled="stoppingPolling"
      @click="$emit('stop-polling')"
    >
      <font-awesome-icon
        v-if="stoppingPolling"
        icon="fa-solid fa-spinner"
        class="animate-spin mr-1"
      />
      <font-awesome-icon v-else icon="fa-solid fa-circle-pause" class="mr-1" />
      Pollingni to'xtatish
    </button>
  </article>
</template>

<script setup lang="ts">
interface Props {
  name: string
  phone: string
  avatar?: string
  userId?: string
  active?: boolean
  listenGroups?: boolean
  listenPollingActive?: boolean
  listenPollingGroupCount?: number
  listenPollingRegionTitle?: string
  listenPollingRegionSlug?: string
  stoppingPolling?: boolean
  balance?: number
  tariffLine?: string
  registeredAt?: string
  role?: string
  selected?: boolean
  clearingDebt?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: true,
  listenGroups: false,
  listenPollingActive: false,
  listenPollingGroupCount: 0,
  stoppingPolling: false,
  clearingDebt: false,
  balance: 0,
  selected: false,
})

const isDebtor = computed(() => (props.balance ?? 0) < 0)

defineEmits<{
  toggle: []
  message: []
  call: []
  balance: []
  tariff: []
  block: []
  open: []
  'stop-polling': []
  'clear-debt': []
}>()

const formattedBalance = computed(() => (props.balance ?? 0).toLocaleString('ru-RU'))
</script>
