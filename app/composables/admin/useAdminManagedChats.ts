export type AdminManagedChat = {
  id: string
  title: string
  username?: string
  membersCount?: number
  avatar?: string
  kind: 'group' | 'channel'
}

export type AdminManagedChatVisibility = 'public' | 'private'

export type CreateAdminManagedChatPayload = {
  title: string
  visibility: AdminManagedChatVisibility
  username?: string
}

export type UsernameCheckState =
  | 'idle'
  | 'checking'
  | 'available'
  | 'taken'
  | 'invalid'
  | 'error'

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

  const checkUsername = async (
    username: string,
  ): Promise<{ ok: boolean; state: UsernameCheckState; normalized?: string }> => {
    const raw = String(username || '').trim().replace(/^@/, '')
    if (raw.length < 3) return { ok: false, state: 'idle' }

    try {
      const res = await useApi('/admin/telegram/username-availability', {
        method: 'GET',
        params: { username: raw },
      })
      if (!res.success) throw new Error(res.message || 'Tekshirilmadi')
      const data = res.data as {
        available?: boolean
        reason?: string
        username?: string
      }
      if (data.reason === 'invalid') return { ok: false, state: 'invalid' }
      if (data.available) {
        return { ok: true, state: 'available', normalized: data.username || raw }
      }
      return { ok: false, state: 'taken' }
    } catch (e: any) {
      return { ok: false, state: 'error' }
    }
  }

  const create = async (payload: CreateAdminManagedChatPayload) => {
    creating.value = true
    error.value = ''
    try {
      const res = await useApi(listPath, {
        method: 'POST',
        body: {
          title: payload.title.trim(),
          visibility: payload.visibility,
          username:
            payload.visibility === 'public'
              ? String(payload.username || '').trim().replace(/^@/, '')
              : undefined,
        },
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

  return { chats, loading, creating, error, load, create, checkUsername }
}