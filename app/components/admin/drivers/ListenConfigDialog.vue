<template>
  <Teleport to="body">
    <Transition name="cd-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[9999] flex items-end justify-center md:items-center bg-black/40 dark:bg-black/70 backdrop-blur-sm"
        @click.self="close"
      >
        <Transition name="cd-sheet" appear>
          <div
            v-if="modelValue"
            class="w-full md:max-w-lg max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div class="p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 class="text-lg font-black text-slate-900 dark:text-white">
                Guruhlarni tinglash
              </h3>
              <p class="text-[11px] font-medium text-slate-400 mt-0.5">
                Haydovchi tinglovchi emas — tanlangan guruhlar polling bilan tinglanadi
              </p>
            </div>

            <div class="flex-1 overflow-y-auto p-4 space-y-4">
              <p v-if="loading" class="text-center text-sm text-slate-400 py-6">
                <font-awesome-icon icon="fa-solid fa-spinner" class="animate-spin mr-2" />
                Yuklanmoqda…
              </p>

              <template v-else>
                <p v-if="error" class="text-center text-sm text-rose-500">{{ error }}</p>

                <label class="block space-y-1.5">
                  <span class="text-[11px] font-black text-slate-500 uppercase tracking-wide">
                    Hudud
                  </span>
                  <select
                    v-model="regionSlug"
                    class="w-full px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value="">— Tanlang —</option>
                    <option
                      v-for="r in regions"
                      :key="r.slug"
                      :value="r.slug"
                    >
                      {{ r.title || r.slug }}
                    </option>
                  </select>
                </label>

                <p
                  v-if="listenerUserId"
                  class="text-[10px] font-semibold text-slate-400 text-center"
                >
                  Tinglovchi userbot: {{ listenerUserId }}
                </p>

                <div
                  v-if="regionSlug"
                  class="space-y-2"
                >
                  <div v-if="groups.length" class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold text-slate-500">
                      {{ selectedIds.size }} / {{ groups.length }} guruh
                    </span>
                    <div class="flex flex-wrap gap-2 justify-end">
                      <button
                        type="button"
                        class="text-[11px] font-black text-sky-600"
                        @click="selectAll"
                      >
                        Hammasi
                      </button>
                      <button
                        type="button"
                        class="text-[11px] font-black text-slate-400"
                        @click="clearSelection"
                      >
                        Tozalash
                      </button>
                      <button
                        v-if="selectedIds.size"
                        type="button"
                        class="inline-flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400"
                        :disabled="!selectedJoinUrls.length"
                        @click="copySelectedLinks"
                      >
                        <font-awesome-icon :icon="copiedLinks ? 'fa-solid fa-check' : 'fa-solid fa-copy'" />
                        {{ copiedLinks ? 'Nusxalandi' : 'Nusxa olish' }}
                      </button>
                    </div>
                  </div>

                  <p v-if="groupsLoading" class="text-center text-sm text-slate-400 py-4">
                    Guruhlar yuklanmoqda…
                  </p>
                  <p
                    v-else-if="!groups.length"
                    class="text-center text-sm text-slate-400 py-4"
                  >
                    Tinglovchida yo'q guruh topilmadi yoki haydovchi guruhlarga a'zo emas
                  </p>

                  <div v-else class="space-y-2 max-h-52 overflow-y-auto">
                    <button
                      v-for="g in groups"
                      :key="g.id"
                      type="button"
                      class="w-full text-left rounded-xl border p-3 transition-all"
                      :class="isSelected(g.id)
                        ? 'border-amber-400/70 bg-amber-50/80 dark:bg-amber-950/30'
                        : 'border-slate-200 dark:border-slate-700'"
                      @click="toggle(g.id)"
                    >
                      <p class="text-sm font-black text-slate-900 dark:text-white truncate">
                        {{ g.title }}
                      </p>
                      <p v-if="g.username" class="text-[11px] text-slate-400">@{{ g.username }}</p>
                    </button>
                  </div>
                </div>
                <p v-else class="text-center text-[11px] text-slate-400 py-2">
                  Avval hududni tanlang
                </p>

                <p
                  v-if="savedActive"
                  class="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 text-center"
                >
                  Tinglash faol — {{ savedGroupCount }} ta guruh, hudud: {{ savedRegionTitle || savedRegionSlug }}
                </p>

                <div
                  v-if="selectedJoinUrls.length"
                  class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-950/50 p-3 space-y-2"
                >
                  <p class="text-[10px] font-black text-slate-500 uppercase tracking-wide">
                    Belgilangan guruh havolalari
                  </p>
                  <textarea
                    :value="selectedJoinUrlsText"
                    readonly
                    rows="4"
                    class="w-full px-2.5 py-2 rounded-lg text-[11px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 resize-y min-h-[4.5rem]"
                  />
                </div>
                <p
                  v-else-if="selectedIds.size && !groupsLoading"
                  class="text-[10px] text-center text-slate-400"
                >
                  Tanlangan guruhlarda ommaviy @username yo'q — havola ko'rinmaydi
                </p>
              </template>
            </div>

            <div class="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                v-if="selectedJoinUrls.length"
                type="button"
                class="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black text-white bg-sky-500 hover:bg-sky-600 active:scale-[0.98] transition-all"
                @click="copySelectedLinks"
              >
                <font-awesome-icon :icon="copiedLinks ? 'fa-solid fa-check' : 'fa-solid fa-copy'" />
                {{ copiedLinks ? 'Nusxalandi' : 'Nusxa olish' }} ({{ selectedJoinUrls.length }})
              </button>
              <button
                type="button"
                class="w-full py-3 rounded-xl text-sm font-black text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50"
                :disabled="saving || !regionSlug || !selectedIds.size"
                @click="save"
              >
                <font-awesome-icon
                  v-if="saving"
                  icon="fa-solid fa-spinner"
                  class="animate-spin mr-2"
                />
                Tinglashni boshlash
              </button>
              <button
                type="button"
                class="w-full py-3 rounded-xl text-sm font-black border border-slate-200 dark:border-slate-700"
                @click="close"
              >
                Bekor
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { AdminDriverGroupRow } from './GroupsListDialog.vue'

type RegionOpt = { slug: string; title: string }

const props = defineProps<{
  modelValue: boolean
  userId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [boolean]
  saved: []
}>()

const loading = ref(false)
const groupsLoading = ref(false)
const saving = ref(false)
const error = ref('')
const regions = ref<RegionOpt[]>([])
const regionSlug = ref('')
const groups = ref<AdminDriverGroupRow[]>([])
const listenerUserId = ref('')
const selectedIds = ref<Set<string>>(new Set())
const savedActive = ref(false)
const savedRegionSlug = ref('')
const savedRegionTitle = ref('')
const savedGroupCount = ref(0)
const copiedLinks = ref(false)
let copiedLinksTimer: ReturnType<typeof setTimeout> | null = null

const selectedJoinUrls = computed(() => {
  const ids = selectedIds.value
  return groups.value
    .filter((g) => ids.has(g.id))
    .map((g) => String(g.joinUrl || '').trim())
    .filter(Boolean)
})

const selectedJoinUrlsText = computed(() => selectedJoinUrls.value.join('\n'))

const close = () => emit('update:modelValue', false)

const isSelected = (id: string) => selectedIds.value.has(id)
const toggle = (id: string) => {
  const next = new Set(selectedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selectedIds.value = next
}
const selectAll = () => {
  selectedIds.value = new Set(groups.value.map((g) => g.id))
}
const clearSelection = () => {
  selectedIds.value = new Set()
}

const copySelectedLinks = async () => {
  const text = selectedJoinUrlsText.value
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copiedLinks.value = true
  if (copiedLinksTimer) clearTimeout(copiedLinksTimer)
  copiedLinksTimer = setTimeout(() => {
    copiedLinks.value = false
  }, 2000)
}

const loadGroupsForRegion = async () => {
  const slug = regionSlug.value.trim()
  if (!props.userId || !slug) {
    groups.value = []
    listenerUserId.value = ''
    return
  }
  groupsLoading.value = true
  error.value = ''
  try {
    const res = await useApi<{
      groups: AdminDriverGroupRow[]
      listenerUserId?: string | null
    }>(`/drivers/${encodeURIComponent(props.userId)}/listen-config/groups`, {
      params: { regionSlug: slug },
    })
    if (!res.success) throw new Error(res.message || 'Guruhlar yuklanmadi')
    groups.value = res.data?.groups || []
    listenerUserId.value = String(res.data?.listenerUserId || '')
  } catch (e: any) {
    groups.value = []
    listenerUserId.value = ''
    error.value = e?.message || 'Guruhlar yuklanmadi'
  } finally {
    groupsLoading.value = false
  }
}

const load = async () => {
  if (!props.userId) return
  loading.value = true
  error.value = ''
  try {
    const res = await useApi<{
      regionSlug?: string
      groupIds?: string[]
      active?: boolean
      regionTitle?: string
      regions?: RegionOpt[]
    }>(`/drivers/${encodeURIComponent(props.userId)}/listen-config`)
    if (!res.success) throw new Error(res.message || 'Yuklanmadi')
    const d = res.data || {}
    regions.value = d.regions || []
    regionSlug.value = String(d.regionSlug || '')
    savedActive.value = !!d.active
    savedRegionSlug.value = regionSlug.value
    savedRegionTitle.value = String(d.regionTitle || '')
    savedGroupCount.value = (d.groupIds || []).length
    selectedIds.value = new Set((d.groupIds || []).map(String))
    if (regionSlug.value) await loadGroupsForRegion()
  } catch (e: any) {
    error.value = e?.message || 'Xato'
  } finally {
    loading.value = false
  }
}

const save = async () => {
  if (!props.userId || !regionSlug.value || !selectedIds.value.size) return
  saving.value = true
  error.value = ''
  try {
    const res = await useApi(`/drivers/${encodeURIComponent(props.userId)}/listen-config`, {
      method: 'PATCH',
      body: {
        regionSlug: regionSlug.value,
        groupIds: Array.from(selectedIds.value),
        startListening: true,
      },
    })
    if (!res.success) throw new Error(res.message || 'Saqlanmadi')
    emit('saved')
    close()
  } catch (e: any) {
    error.value = e?.message || 'Saqlanmadi'
  } finally {
    saving.value = false
  }
}

watch(regionSlug, () => {
  void loadGroupsForRegion()
})

watch(
  () => props.modelValue,
  (open) => {
    if (open) void load()
  },
)
</script>