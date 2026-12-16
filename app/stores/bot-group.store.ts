import { defineStore } from 'pinia'
import { normalizePublicGroupUsernameInput } from '~/utils/telegramGroupInput'

export interface BotGroupRow {
  id: string
  regionSlug?: string
  kind?: 'public' | 'private'
  username: string
  inviteLink?: string
  keywords: string[]
  listenerUserId: string
  tariffIds: string[]
  active: boolean
  hasBotToken?: boolean
  tokenMasked?: string
  botUsername?: string
  botRunning?: boolean
  botLastError?: string
  launching?: boolean
  telegramChatId?: string
  title?: string
  telegramTitle?: string
  botIsAdmin?: boolean
  lastPostAt?: string
  lastError?: string
  postOrdersToPublic?: boolean
  groupInviteRewardAmount?: number
  privateMembershipFree?: boolean
}

export interface BotRegionCard {
  slug: string
  title: string
  keywords: string[]
  listenerUserId: string
  tariffIds: string[]
  active: boolean
  postOrdersToPublic?: boolean
  groupInviteRewardAmount?: number
  privateMembershipFree?: boolean
  public?: BotGroupRow
  private?: BotGroupRow
}

export type ListenerCandidate = {
  userId: string
  firstName: string
  lastName: string
  username: string
  phoneNumber: string
  listenGroups: boolean
  listenerDisplayName: string
  label: string
}

export type BotRegionSidePayload = {
  username?: string
  inviteLink?: string
}

export type BotRegionPayload = {
  regionSlug: string
  title?: string
  listenerUserId: string
  tariffIds?: string[]
  active?: boolean
  /** Bitta bot — public va private guruhlar uchun */
  botToken?: string
  postOrdersToPublic?: boolean
  groupInviteRewardAmount?: number
  privateMembershipFree?: boolean
  public: BotRegionSidePayload
  private: BotRegionSidePayload
}

const readListenerId = (g: any): string => {
  const single = String(g?.listenerUserId || '').trim()
  if (single) return single
  if (Array.isArray(g?.listenerUserIds) && g.listenerUserIds.length) {
    return String(g.listenerUserIds[0] || '').trim()
  }
  return ''
}

const toRow = (g: any): BotGroupRow => ({
  id: String(g.id || g._id),
  regionSlug: g.regionSlug || '',
  kind: g.kind || 'public',
  username: g.username,
  inviteLink: g.inviteLink || '',
  keywords: Array.isArray(g.keywords) ? g.keywords : [],
  listenerUserId: readListenerId(g),
  tariffIds: Array.isArray(g.tariffIds) ? g.tariffIds.map(String) : [],
  active: !!g.active,
  hasBotToken: !!g.hasBotToken,
  tokenMasked: g.tokenMasked || '',
  botUsername: g.botUsername,
  botRunning: !!g.botRunning,
  botLastError: g.botLastError,
  launching: !!g.launching,
  telegramChatId: g.telegramChatId,
  title: g.title,
  telegramTitle: g.telegramTitle,
  botIsAdmin: g.botIsAdmin,
  lastPostAt: g.lastPostAt,
  lastError: g.lastError,
  postOrdersToPublic: g.postOrdersToPublic !== false,
  groupInviteRewardAmount: Number(g.groupInviteRewardAmount ?? 500),
  privateMembershipFree: !!g.privateMembershipFree,
})

function buildRegionCards(rows: BotGroupRow[]): BotRegionCard[] {
  const map = new Map<string, BotRegionCard>()
  for (const row of rows) {
    const slug =
      String(row.regionSlug || '').trim() ||
      String(row.username || '').replace(/-private$/, '') ||
      row.username
    if (!slug) continue
    if (!map.has(slug)) {
      map.set(slug, {
        slug,
        title: row.title || row.telegramTitle || slug,
        keywords: row.keywords,
        listenerUserId: row.listenerUserId || '',
        tariffIds: row.tariffIds || [],
        active: row.active,
        postOrdersToPublic: row.postOrdersToPublic !== false,
        groupInviteRewardAmount: row.groupInviteRewardAmount ?? 500,
        privateMembershipFree: !!row.privateMembershipFree,
      })
    }
    const card = map.get(slug)!
    if (row.kind === 'private') card.private = row
    else card.public = row
    if (row.title) card.title = row.title
    if (row.keywords?.length) card.keywords = row.keywords
    if (row.listenerUserId) card.listenerUserId = row.listenerUserId
    if (row.tariffIds?.length) card.tariffIds = row.tariffIds
    if (row.postOrdersToPublic !== undefined) card.postOrdersToPublic = row.postOrdersToPublic !== false
    if (row.groupInviteRewardAmount !== undefined) {
      card.groupInviteRewardAmount = Number(row.groupInviteRewardAmount)
    }
    if (row.privateMembershipFree !== undefined) {
      card.privateMembershipFree = !!row.privateMembershipFree
    }
    card.active = card.active || row.active
  }
  return [...map.values()].sort((a, b) => a.title.localeCompare(b.title, 'uz'))
}

async function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export const useBotGroupStore = defineStore('botGroup', () => {
  const groups = ref<BotGroupRow[]>([])
  const listenerCandidates = ref<ListenerCandidate[]>([])
  const isLoading = ref(false)
  const isSaving = ref(false)

  const regionCards = computed(() => buildRegionCards(groups.value))

  const fetchGroups = async () => {
    try {
      isLoading.value = true
      const response = await useApi('/bot-groups')
      if (response.success) {
        groups.value = (response.data.groups ?? []).map(toRow)
      }
      return response
    } catch (error) {
      console.error('FetchBotGroups error:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchListenerCandidates = async () => {
    try {
      const response = await useApi('/bot-groups/listener-candidates')
      if (response.success) {
        listenerCandidates.value = (response.data.candidates ?? []) as ListenerCandidate[]
      }
      return response
    } catch (error) {
      console.error('FetchListenerCandidates error:', error)
      throw error
    }
  }

  const pollGroupRunning = async (id: string, attempts = 8) => {
    for (let i = 0; i < attempts; i++) {
      await wait(2000)
      try {
        await fetchGroups()
        const row = groups.value.find(g => g.id === id)
        if (row?.botRunning) return
        if (row?.botLastError && !row?.launching) return
      } catch { /* ignore */ }
    }
  }

  const createRegion = async (payload: BotRegionPayload) => {
    try {
      isSaving.value = true
      const response = await useApi('/bot-groups/region', {
        method: 'POST',
        body: {
          regionSlug: payload.regionSlug.trim(),
          title: payload.title?.trim() || undefined,
          listenerUserId: payload.listenerUserId?.trim() || '',
          tariffIds: payload.tariffIds || [],
          active: payload.active !== false,
          postOrdersToPublic: payload.postOrdersToPublic !== false,
          groupInviteRewardAmount: payload.groupInviteRewardAmount ?? 500,
          privateMembershipFree: !!payload.privateMembershipFree,
          botToken: payload.botToken?.trim(),
          public: {
            username: normalizePublicGroupUsernameInput(payload.public.username || ''),
          },
          private: {
            inviteLink: payload.private.inviteLink?.trim(),
          },
        },
        timeout: 45_000,
      })
      if (response.success) await fetchGroups()
      return response
    } catch (error) {
      console.error('CreateBotRegion error:', error)
      throw error
    } finally {
      isSaving.value = false
    }
  }

  const updateRegion = async (slug: string, payload: Partial<BotRegionPayload>) => {
    try {
      isSaving.value = true
      const body: Record<string, unknown> = {}
      if (payload.regionSlug !== undefined) {
        body.regionSlug = String(payload.regionSlug || '').trim()
      }
      if (payload.title !== undefined) body.title = payload.title?.trim() || ''
      if (payload.listenerUserId !== undefined) {
        body.listenerUserId = String(payload.listenerUserId || '').trim()
      }
      if (payload.tariffIds !== undefined) {
        body.tariffIds = payload.tariffIds
      }
      if (payload.active !== undefined) body.active = !!payload.active
      if (payload.postOrdersToPublic !== undefined) body.postOrdersToPublic = !!payload.postOrdersToPublic
      if (payload.groupInviteRewardAmount !== undefined) {
        body.groupInviteRewardAmount = Number(payload.groupInviteRewardAmount)
      }
      if (payload.privateMembershipFree !== undefined) {
        body.privateMembershipFree = !!payload.privateMembershipFree
      }
      if (payload.botToken?.trim()) body.botToken = payload.botToken.trim()
      if (payload.public) {
        body.public = {
          username: normalizePublicGroupUsernameInput(payload.public.username || ''),
        }
      }
      if (payload.private) {
        body.private = {
          inviteLink: payload.private.inviteLink?.trim(),
        }
      }
      const response = await useApi(`/bot-groups/region/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        body,
        timeout: 45_000,
      })
      if (response.success) await fetchGroups()
      return response
    } catch (error) {
      console.error('UpdateBotRegion error:', error)
      throw error
    } finally {
      isSaving.value = false
    }
  }

  const deleteRegion = async (slug: string) => {
    try {
      isSaving.value = true
      const response = await useApi(`/bot-groups/region/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      })
      if (response.success) {
        groups.value = groups.value.filter(g => g.regionSlug !== slug)
      }
      return response
    } catch (error) {
      console.error('DeleteBotRegion error:', error)
      throw error
    } finally {
      isSaving.value = false
    }
  }

  const refreshGroup = async (id: string) => {
    try {
      isSaving.value = true
      const response = await useApi(`/bot-groups/${id}/refresh`, {
        method: 'POST',
        timeout: 45_000,
      })
      if (response.success) {
        const row = toRow(response.data)
        const idx = groups.value.findIndex(g => g.id === id)
        if (idx !== -1) groups.value[idx] = row
        if (row.launching) void pollGroupRunning(row.id)
      }
      return response
    } catch (error) {
      console.error('RefreshBotGroup error:', error)
      throw error
    } finally {
      isSaving.value = false
    }
  }

  const appendKeyword = async (_id: string, _keyword: string) => {
    throw new Error('Kalit so\'z qo\'shish o\'chirilgan — Bot guruhlarida tinglovchi userbotlarni tanlang')
  }

  return {
    groups,
    listenerCandidates,
    regionCards,
    isLoading,
    isSaving,
    fetchGroups,
    fetchListenerCandidates,
    createRegion,
    updateRegion,
    deleteRegion,
    refreshGroup,
    appendKeyword,
  }
})
