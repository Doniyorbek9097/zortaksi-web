<template>
  <BaseConfirmDialog
    :model-value="modelValue"
    :title="title"
    :message="hint"
    confirm-text="Yaratish"
    cancel-text="Bekor"
    variant="primary"
    :loading="loading"
    :close-on-confirm="false"
    @update:model-value="emit('update:modelValue', $event)"
    @confirm="onConfirm"
    @cancel="emit('update:modelValue', false)"
  >
    <label class="block mt-3">
      <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Nom</span>
      <input
        v-model="localTitle"
        type="text"
        maxlength="128"
        class="mt-1.5 w-full px-3 py-2.5 rounded-xl text-[14px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
        :placeholder="placeholder"
      />
    </label>

    <div class="mt-4">
      <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Ko'rinish</span>
      <div class="mt-1.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          class="py-2.5 rounded-xl text-[12px] font-black border transition-colors"
          :class="visibility === 'public'
            ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
            : 'border-slate-200 dark:border-slate-700 text-slate-500'"
          @click="setVisibility('public')"
        >
          Ochiq
        </button>
        <button
          type="button"
          class="py-2.5 rounded-xl text-[12px] font-black border transition-colors"
          :class="visibility === 'private'
            ? 'border-slate-600 bg-slate-500/10 text-slate-800 dark:text-slate-200'
            : 'border-slate-200 dark:border-slate-700 text-slate-500'"
          @click="setVisibility('private')"
        >
          Yopiq
        </button>
      </div>
      <p class="mt-1.5 text-[10px] font-medium text-slate-400 leading-snug">
        Ochiq — @username bilan; yopiq — faqat havola orqali.
      </p>
    </div>

    <label v-if="visibility === 'public'" class="block mt-3">
      <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">@username</span>
      <div class="relative mt-1.5">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[13px]">@</span>
        <input
          v-model="localUsername"
          type="text"
          maxlength="32"
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
          class="w-full pl-7 pr-3 py-2.5 rounded-xl text-[14px] font-medium bg-white dark:bg-slate-900 border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          :class="usernameBorderClass"
          placeholder="zor_taksi_toshkent"
          @input="onUsernameInput"
        />
      </div>
      <p class="mt-1 text-[10px] font-semibold" :class="usernameHintClass">
        {{ usernameHint }}
      </p>
    </label>

    <p v-if="error" class="mt-2 text-[11px] font-semibold text-red-500">{{ error }}</p>
  </BaseConfirmDialog>
</template>

<script setup lang="ts">
import type {
  AdminManagedChatVisibility,
  CreateAdminManagedChatPayload,
  UsernameCheckState,
} from '~/composables/admin/useAdminManagedChats'

const props = defineProps<{
  modelValue: boolean
  title: string
  hint: string
  placeholder: string
  loading?: boolean
  error?: string
  checkUsername?: (username: string) => Promise<{
    ok: boolean
    state: UsernameCheckState
    normalized?: string
  }>
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  submit: [payload: CreateAdminManagedChatPayload]
}>()

const localTitle = ref('')
const localUsername = ref('')
const visibility = ref<AdminManagedChatVisibility>('private')
const usernameState = ref<UsernameCheckState>('idle')
const normalizedUsername = ref('')
let usernameCheckTimer: ReturnType<typeof setTimeout> | null = null
let usernameCheckSeq = 0

const resetForm = () => {
  localTitle.value = ''
  localUsername.value = ''
  visibility.value = 'private'
  usernameState.value = 'idle'
  normalizedUsername.value = ''
  if (usernameCheckTimer) clearTimeout(usernameCheckTimer)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) resetForm()
  },
)

const setVisibility = (v: AdminManagedChatVisibility) => {
  visibility.value = v
  if (v === 'private') {
    usernameState.value = 'idle'
    normalizedUsername.value = ''
  } else if (localUsername.value.trim().replace(/^@/, '').length >= 5) {
    scheduleUsernameCheck()
  }
}

const scheduleUsernameCheck = () => {
  if (usernameCheckTimer) clearTimeout(usernameCheckTimer)
  const seq = ++usernameCheckSeq
  usernameCheckTimer = setTimeout(() => void runUsernameCheck(seq), 450)
}

const onUsernameInput = () => {
  const raw = localUsername.value.replace(/^@/, '').toLowerCase().replace(/[^a-z0-9_]/g, '')
  if (raw !== localUsername.value.replace(/^@/, '')) {
    localUsername.value = raw
  }
  if (visibility.value !== 'public') return
  if (raw.length < 5) {
    usernameState.value = raw.length ? 'invalid' : 'idle'
    normalizedUsername.value = ''
    return
  }
  usernameState.value = 'checking'
  scheduleUsernameCheck()
}

const runUsernameCheck = async (seq: number) => {
  if (!props.checkUsername || visibility.value !== 'public') return
  const raw = localUsername.value.trim().replace(/^@/, '')
  if (raw.length < 5) {
    usernameState.value = raw.length ? 'invalid' : 'idle'
    return
  }
  const result = await props.checkUsername(raw)
  if (seq !== usernameCheckSeq) return
  usernameState.value = result.state
  normalizedUsername.value = result.normalized || ''
}

const usernameHint = computed(() => {
  if (visibility.value !== 'public') return ''
  switch (usernameState.value) {
    case 'checking':
      return 'Username tekshirilmoqda…'
    case 'available':
      return normalizedUsername.value
        ? `@${normalizedUsername.value} — bo'sh`
        : 'Bo\'sh'
    case 'taken':
      return 'Band — boshqa username kiriting'
    case 'invalid':
      return '5–32 belgi, lotin, raqam, _ (harf bilan boshlansin)'
    case 'error':
      return 'Tekshiruv xato — qayta urinib ko\'ring'
    default:
      return 'Kamida 5 belgidan keyin mavjudligi tekshiriladi'
  }
})

const usernameHintClass = computed(() => {
  switch (usernameState.value) {
    case 'available':
      return 'text-emerald-600 dark:text-emerald-400'
    case 'taken':
    case 'invalid':
    case 'error':
      return 'text-red-500'
    case 'checking':
      return 'text-sky-600 dark:text-sky-400'
    default:
      return 'text-slate-400'
  }
})

const usernameBorderClass = computed(() => {
  if (visibility.value !== 'public') return 'border-slate-200 dark:border-slate-700'
  switch (usernameState.value) {
    case 'available':
      return 'border-emerald-400 dark:border-emerald-600'
    case 'taken':
    case 'invalid':
    case 'error':
      return 'border-red-400 dark:border-red-600'
    default:
      return 'border-slate-200 dark:border-slate-700'
  }
})

const canSubmit = computed(() => {
  const t = localTitle.value.trim()
  if (t.length < 2) return false
  if (visibility.value === 'private') return true
  const u = (normalizedUsername.value || localUsername.value.trim().replace(/^@/, '')).trim()
  if (u.length < 5) return false
  return usernameState.value === 'available'
})

const onConfirm = () => {
  if (!canSubmit.value) return
  const payload: CreateAdminManagedChatPayload = {
    title: localTitle.value.trim(),
    visibility: visibility.value,
  }
  if (visibility.value === 'public') {
    payload.username =
      normalizedUsername.value || localUsername.value.trim().replace(/^@/, '')
  }
  emit('submit', payload)
}
</script>