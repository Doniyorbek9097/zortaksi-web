<template>
  <div class="space-y-2.5 w-full min-w-0 max-w-full overflow-hidden">
    <p class="text-[11px] font-black uppercase tracking-wider opacity-80">
      ✅ To'lov usuli
    </p>

    <div
      v-if="tariffName || amountLabel"
      class="rounded-xl px-3 py-2.5 space-y-1 overflow-hidden"
      :class="out
        ? 'bg-white/15'
        : 'bg-sky-50 dark:bg-sky-950/40 border border-sky-200/70 dark:border-sky-800/50'"
    >
      <p v-if="tariffName" class="text-[13px] font-bold break-words">
        <span class="opacity-70 font-semibold">📦 Tarif:</span> {{ tariffName }}
      </p>
      <p v-if="amountLabel" class="text-[15px] font-black">
        <span class="opacity-70 text-[13px] font-semibold">💰 Summa:</span> {{ amountLabel }}
      </p>
    </div>

    <p v-if="name && !tariffName" class="text-[13px] font-bold leading-snug break-words">
      {{ name }}
    </p>

    <button
      v-for="card in cards"
      :key="card"
      type="button"
      class="w-full min-w-0 max-w-full overflow-hidden flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 active:scale-[0.99] transition-all"
      :class="out
        ? 'bg-white/15 hover:bg-white/20'
        : 'bg-teal-50 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-800/50'"
      @click="copyCard(card)"
    >
      <span class="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        <font-awesome-icon icon="fa-solid fa-credit-card" class="shrink-0 opacity-80" />
        <span class="text-[13px] sm:text-[15px] font-black tabular-nums tracking-wide truncate overflow-hidden">
          💳 {{ formatCard(card) }}
        </span>
      </span>
      <span
        class="text-[11px] font-black shrink-0"
        :class="out ? 'text-white/90' : 'text-teal-600 dark:text-teal-400'"
      >
        {{ copied === card ? 'Nusxa!' : 'Nusxa' }}
      </span>
    </button>

    <p v-if="owner" class="text-[12px] font-bold opacity-90 break-words">
      👤 Karta egasi: {{ owner }}
    </p>

    <p class="text-[12px] leading-relaxed opacity-80 break-words">
      📸 Karta orqali to'lov qiling va chek/skrinshot yuboring.
    </p>
  </div>
</template>

<script setup lang="ts">
interface Props {
  name?: string
  owner?: string
  cards: string[]
  tariffName?: string
  amount?: number
  out?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  name: '',
  owner: '',
  tariffName: '',
  amount: 0,
  out: false,
})

const copied = ref('')

const formatCard = (digits: string) =>
  String(digits || '').replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim()

const amountLabel = computed(() => {
  const n = Math.round(Number(props.amount) || 0)
  if (n <= 0) return ''
  const s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${s} so'm`
})

const copyCard = async (card: string) => {
  try {
    await navigator.clipboard.writeText(card.replace(/\D/g, ''))
    copied.value = card
    setTimeout(() => {
      if (copied.value === card) copied.value = ''
    }, 2000)
  } catch {
    /* ignore */
  }
}
</script>