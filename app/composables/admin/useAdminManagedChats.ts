export type AdminManagedChat = {
  id: string
  title: string
  username?: string
  membersCount?: number
  avatar?: string
  kind: 'group' | 'channel'
}

export function formatMemberCount(n?: number | null): string {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return '—'
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(Math.round(v))
}

export function useAdminManagedChats(kind: 'group' | 'channel') {
  const chats = ref<AdminManagedChat[]>([])
  const loading = ref(false)
  const creating = ref(false)
  const error = ref('')

  const listPath = kind === 'group' ? '/admin/telegram/groups' : '/admin/telegram/channels'

  const load = async (force = false) => {
    loading.value = true
    error.value = ''
    try {
      const res = await useApi(listPath, {
        method: 'GET',
        params: force ? { force: '1' } : undefined,
      })
      if (!res.success) throw new Error(res.message || 'Yuklanmadi')
      chats.value = (res.data?.chats ?? []) as AdminManagedChat[]
    } catch (e: any) {
      error.value = e?.response?.data?.message || e?.message || 'Yuklanmadi'
      chats.value = []
    } finally {
      loading.value = false
    }
  }

  const create = async (title: string) => {
    creating.value = true
    error.value = ''
    try {
      const res = await useApi(listPath, {
        method: 'POST',
        body: { title: title.trim() },
      })
      if (!res.success) throw new Error(res.message || 'Yaratilmadi')
      const chat = res.data?.chat as AdminManagedChat | undefined
      if (chat?.id) {
        const exists = chats.value.some((c) => String(c.id) === String(chat.id))
        if (!exists) {
          chats.value = [chat, ...chats.value].sort((a, b) =>
            a.title.localeCompare(b.title, 'uz', { sensitivity: 'base' }),
          )
        }
      } else {
        await load(true)
      }
      return true
    } catch (e: any) {
      error.value = e?.response?.data?.message || e?.message || 'Yaratilmadi'
      return false
    } finally {
      creating.value = false
    }
  }

  return { chats, loading, creating, error, load, create }
}