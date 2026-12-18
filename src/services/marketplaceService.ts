import {
  DEMO_CONVERSATIONS,
  DEMO_LISTINGS,
  DEMO_MESSAGES,
  DEMO_PROFILES,
  DEMO_REPORTS,
  DEMO_WISHLIST_IDS,
} from '../data/demoSeed'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  ChatMessage,
  Conversation,
  Listing,
  ListingInput,
  ListingReport,
  ListingStatus,
  UserProfile,
} from '../types/marketplace'
import { inferCampusFromEmail, isValidCollegeEmail } from '../utils/emailValidation'

interface DemoStoreState {
  profiles: UserProfile[]
  listings: Listing[]
  conversations: Conversation[]
  messages: ChatMessage[]
  wishlists: Record<string, string[]>
  reports: ListingReport[]
  currentUserId: string | null
}

const DEMO_STORAGE_KEY = 'campuswheels_rscoe_v4'
const DEMO_CHANNEL_NAME = 'quadpop_realtime_sync'
const LOCAL_EVENT_NAME = 'quadpop-store-updated'

function getPaletteColor(seed: string): string {
  const palette = ['#6C3BFF', '#FF5A36', '#00C47D', '#FF3B8B', '#06B6D4', '#FFB020']
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return palette[Math.abs(hash) % palette.length]
}

function createInitialDemoState(): DemoStoreState {
  return {
    profiles: structuredClone(DEMO_PROFILES),
    listings: structuredClone(DEMO_LISTINGS),
    conversations: structuredClone(DEMO_CONVERSATIONS),
    messages: structuredClone(DEMO_MESSAGES),
    wishlists: structuredClone(DEMO_WISHLIST_IDS),
    reports: structuredClone(DEMO_REPORTS),
    currentUserId: DEMO_PROFILES[0].id,
  }
}

function loadDemoState(): DemoStoreState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) {
      const initial = createInitialDemoState()
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw) as DemoStoreState
  } catch {
    return createInitialDemoState()
  }
}

function saveDemoState(state: DemoStoreState): void {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent(LOCAL_EVENT_NAME))
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(DEMO_CHANNEL_NAME)
    channel.postMessage({ type: 'sync', at: Date.now() })
    channel.close()
  }
}

function hydrateListing(
  listing: Listing,
  profiles: UserProfile[],
  reports: ListingReport[]
): Listing {
  const seller = profiles.find((p) => p.id === listing.seller_id)
  const report_count = reports.filter((r) => r.listing_id === listing.id).length
  return { ...listing, seller, report_count }
}

function readFileAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read selected image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(String(reader.result))
      img.onload = () => {
        const maxDim = 960
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export const marketplaceService = {
  isLiveSupabase(): boolean {
    return isSupabaseConfigured && supabase !== null
  },

  resetDemoStore(): void {
    const fresh = createInitialDemoState()
    saveDemoState(fresh)
  },

  // ---------------------------------------------------------------------------
  // AUTH & PROFILES
  // ---------------------------------------------------------------------------
  async getCurrentProfile(): Promise<UserProfile | null> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      if (!state.currentUserId) return null
      return state.profiles.find((p) => p.id === state.currentUserId) ?? null
    }

    const { data: sessionData } = await supabase!.auth.getSession()
    const user = sessionData.session?.user
    if (!user) return null

    const { data, error } = await supabase!
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (!error && data) return data as UserProfile

    // Auto-heal profile if user exists in Auth before trigger was installed
    if (user.email) {
      const email = user.email.toLowerCase()
      const meta = (user.user_metadata ?? {}) as Record<string, string>
      const fallbackProfile = {
        id: user.id,
        email,
        full_name: meta.full_name?.trim() || email.split('@')[0],
        campus_name: meta.campus_name?.trim() || inferCampusFromEmail(email),
        dorm_or_major: meta.dorm_or_major?.trim() || 'Student',
        avatar_color: getPaletteColor(email),
      }
      const { data: created } = await supabase!
        .from('profiles')
        .upsert(fallbackProfile, { onConflict: 'id' })
        .select('*')
        .maybeSingle()
      if (created) return created as UserProfile
    }

    return null
  },

  async signUpWithCollegeEmail(params: {
    email: string
    password: string
    fullName: string
    dormOrMajor: string
  }): Promise<{ profile: UserProfile | null; needsEmailConfirmation: boolean }> {
    const email = params.email.trim().toLowerCase()
    const validation = isValidCollegeEmail(email)
    if (!validation.valid) {
      throw new Error(validation.reason ?? 'Invalid college email address.')
    }
    if (params.password.length < 6) {
      throw new Error('Password must be at least 6 characters.')
    }

    const campusName = inferCampusFromEmail(email)

    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const existing = state.profiles.find((p) => p.email.toLowerCase() === email)
      if (existing) {
        if (existing.is_blocked) {
          throw new Error('This account has been blocked by campus admins.')
        }
        state.currentUserId = existing.id
        saveDemoState(state)
        return { profile: existing, needsEmailConfirmation: false }
      }

      const newProfile: UserProfile = {
        id: `student-${crypto.randomUUID()}`,
        email,
        full_name: params.fullName.trim() || email.split('@')[0],
        campus_name: campusName,
        dorm_or_major: params.dormOrMajor.trim() || 'Student',
        avatar_color: getPaletteColor(email),
        is_admin: false,
        is_blocked: false,
        created_at: new Date().toISOString(),
      }
      state.profiles.push(newProfile)
      state.currentUserId = newProfile.id
      saveDemoState(state)
      return { profile: newProfile, needsEmailConfirmation: false }
    }

    const { data, error } = await supabase!.auth.signUp({
      email,
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          campus_name: campusName,
          dorm_or_major: params.dormOrMajor.trim() || 'Student',
        },
      },
    })

    if (error) throw new Error(error.message)

    if (!data.session) {
      return { profile: null, needsEmailConfirmation: true }
    }

    const profile = await this.getCurrentProfile()
    return { profile, needsEmailConfirmation: false }
  },

  async signIn(emailInput: string, password: string): Promise<UserProfile> {
    const email = emailInput.trim().toLowerCase()
    const validation = isValidCollegeEmail(email)
    if (!validation.valid) {
      throw new Error(validation.reason ?? 'Use your college email address to sign in.')
    }

    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const user = state.profiles.find((p) => p.email.toLowerCase() === email)
      if (!user) {
        throw new Error('No demo account found for that email. Sign up or pick a quick demo profile!')
      }
      if (user.is_blocked) {
        throw new Error('Your account has been blocked by a campus moderator.')
      }
      state.currentUserId = user.id
      saveDemoState(state)
      return user
    }

    const { error } = await supabase!.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)

    const profile = await this.getCurrentProfile()
    if (!profile) {
      throw new Error('Profile could not be loaded.')
    }
    if (profile.is_blocked) {
      await supabase!.auth.signOut()
      throw new Error('Your account has been blocked by a campus moderator.')
    }
    return profile
  },

  async signOut(): Promise<void> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      state.currentUserId = null
      saveDemoState(state)
      return
    }
    await supabase!.auth.signOut()
  },

  async updateCurrentProfile(
    userId: string,
    patch: { full_name: string; dorm_or_major: string }
  ): Promise<UserProfile> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const idx = state.profiles.findIndex((p) => p.id === userId)
      if (idx === -1) throw new Error('Profile not found')
      const updated = { ...state.profiles[idx], ...patch }
      state.profiles[idx] = updated
      saveDemoState(state)
      return updated
    }

    const { data, error } = await supabase!
      .from('profiles')
      .update(patch)
      .eq('id', userId)
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    return data as UserProfile
  },

  getDemoProfiles(): UserProfile[] {
    return loadDemoState().profiles
  },

  switchDemoUser(userId: string): UserProfile {
    const state = loadDemoState()
    const found = state.profiles.find((p) => p.id === userId)
    if (!found) throw new Error('Demo user not found')
    if (found.is_blocked) {
      throw new Error(`${found.full_name} is currently blocked by campus admin.`)
    }
    state.currentUserId = found.id
    saveDemoState(state)
    return found
  },

  // ---------------------------------------------------------------------------
  // LISTINGS & IMAGE STORAGE
  // ---------------------------------------------------------------------------
  async uploadListingPhotos(files: File[], userId: string): Promise<string[]> {
    if (files.length === 0) return []

    if (!this.isLiveSupabase()) {
      return Promise.all(files.map((f) => readFileAsCompressedDataUrl(f)))
    }

    const uploadedUrls: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${userId}/${Date.now()}-${crypto.randomUUID()}.${ext}`
      const { error } = await supabase!.storage.from('listing-images').upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })
      if (error) throw new Error(`Photo upload failed: ${error.message}`)
      const { data } = supabase!.storage.from('listing-images').getPublicUrl(path)
      uploadedUrls.push(data.publicUrl)
    }
    return uploadedUrls
  },

  async getListings(options?: { includeRemoved?: boolean }): Promise<Listing[]> {
    const includeRemoved = options?.includeRemoved ?? false

    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const blockedIds = new Set(state.profiles.filter((p) => p.is_blocked).map((p) => p.id))
      return state.listings
        .filter((item) => {
          if (includeRemoved) return true
          return item.status !== 'removed' && !blockedIds.has(item.seller_id)
        })
        .map((item) => hydrateListing(item, state.profiles, state.reports))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }

    let query = supabase!
      .from('listings')
      .select('*, seller:profiles(*), reports(id)')
      .order('created_at', { ascending: false })

    if (!includeRemoved) {
      query = query.neq('status', 'removed')
    }

    const { data, error } = await query
    if (error) throw new Error(error.message)

    return (data ?? []).map((row) => {
      const reportsArr = Array.isArray(row.reports) ? row.reports : []
      return {
        ...row,
        price: Number(row.price),
        report_count: reportsArr.length,
      } as Listing
    })
  },

  async getListingById(id: string): Promise<Listing | null> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const found = state.listings.find((l) => l.id === id)
      if (!found) return null
      return hydrateListing(found, state.profiles, state.reports)
    }

    const { data, error } = await supabase!
      .from('listings')
      .select('*, seller:profiles(*), reports(id)')
      .eq('id', id)
      .single()

    if (error || !data) return null
    const reportsArr = Array.isArray(data.reports) ? data.reports : []
    return {
      ...data,
      price: Number(data.price),
      report_count: reportsArr.length,
    } as Listing
  },

  async createListing(input: ListingInput, sellerId: string): Promise<Listing> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const seller = state.profiles.find((p) => p.id === sellerId)
      if (!seller || seller.is_blocked) {
        throw new Error('Blocked accounts cannot post listings.')
      }
      const timestamp = new Date().toISOString()
      const created: Listing = {
        id: `item-${crypto.randomUUID()}`,
        seller_id: sellerId,
        ...input,
        status: 'available',
        created_at: timestamp,
        updated_at: timestamp,
      }
      state.listings.unshift(created)
      saveDemoState(state)
      return hydrateListing(created, state.profiles, state.reports)
    }

    const { data, error } = await supabase!
      .from('listings')
      .insert({
        seller_id: sellerId,
        ...input,
      })
      .select('*, seller:profiles(*)')
      .single()

    if (error) throw new Error(error.message)
    return { ...data, price: Number(data.price) } as Listing
  },

  async updateListing(
    listingId: string,
    patch: Partial<ListingInput> & { status?: ListingStatus; removed_reason?: string | null }
  ): Promise<Listing> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const index = state.listings.findIndex((l) => l.id === listingId)
      if (index === -1) throw new Error('Listing not found')
      const updated: Listing = {
        ...state.listings[index],
        ...patch,
        updated_at: new Date().toISOString(),
      }
      state.listings[index] = updated
      saveDemoState(state)
      return hydrateListing(updated, state.profiles, state.reports)
    }

    const { data, error } = await supabase!
      .from('listings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', listingId)
      .select('*, seller:profiles(*)')
      .single()

    if (error) throw new Error(error.message)
    return { ...data, price: Number(data.price) } as Listing
  },

  async deleteListing(listingId: string): Promise<void> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      state.listings = state.listings.filter((l) => l.id !== listingId)
      state.conversations = state.conversations.filter((c) => c.listing_id !== listingId)
      state.reports = state.reports.filter((r) => r.listing_id !== listingId)
      for (const uid of Object.keys(state.wishlists)) {
        state.wishlists[uid] = state.wishlists[uid].filter((id) => id !== listingId)
      }
      saveDemoState(state)
      return
    }

    const { error } = await supabase!.from('listings').delete().eq('id', listingId)
    if (error) throw new Error(error.message)
  },

  // ---------------------------------------------------------------------------
  // WISHLIST
  // ---------------------------------------------------------------------------
  async getWishlistIds(userId: string): Promise<string[]> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      return state.wishlists[userId] ?? []
    }

    const { data, error } = await supabase!
      .from('wishlists')
      .select('listing_id')
      .eq('user_id', userId)

    if (error) return []
    return (data ?? []).map((row) => row.listing_id as string)
  },

  async toggleWishlist(userId: string, listingId: string, currentlySaved: boolean): Promise<boolean> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const current = new Set(state.wishlists[userId] ?? [])
      if (currentlySaved) {
        current.delete(listingId)
      } else {
        current.add(listingId)
      }
      state.wishlists[userId] = Array.from(current)
      saveDemoState(state)
      return !currentlySaved
    }

    if (currentlySaved) {
      const { error } = await supabase!
        .from('wishlists')
        .delete()
        .eq('user_id', userId)
        .eq('listing_id', listingId)
      if (error) throw new Error(error.message)
      return false
    } else {
      const { error } = await supabase!
        .from('wishlists')
        .insert({ user_id: userId, listing_id: listingId })
      if (error) throw new Error(error.message)
      return true
    }
  },

  // ---------------------------------------------------------------------------
  // REALTIME BUYER-SELLER CHAT & INBOX
  // ---------------------------------------------------------------------------
  async getOrCreateConversation(params: {
    listingId: string
    buyerId: string
    sellerId: string
  }): Promise<Conversation> {
    if (params.buyerId === params.sellerId) {
      throw new Error('You cannot start a chat on your own listing.')
    }

    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const existing = state.conversations.find(
        (c) =>
          c.listing_id === params.listingId &&
          c.buyer_id === params.buyerId &&
          c.seller_id === params.sellerId
      )
      if (existing) return existing

      const nowIso = new Date().toISOString()
      const created: Conversation = {
        id: `conv-${crypto.randomUUID()}`,
        listing_id: params.listingId,
        buyer_id: params.buyerId,
        seller_id: params.sellerId,
        last_message_text: 'Started a conversation',
        last_message_at: nowIso,
        created_at: nowIso,
      }
      state.conversations.unshift(created)
      saveDemoState(state)
      return created
    }

    const { data: existing } = await supabase!
      .from('conversations')
      .select('*')
      .eq('listing_id', params.listingId)
      .eq('buyer_id', params.buyerId)
      .eq('seller_id', params.sellerId)
      .maybeSingle()

    if (existing) return existing as Conversation

    const { data, error } = await supabase!
      .from('conversations')
      .insert({
        listing_id: params.listingId,
        buyer_id: params.buyerId,
        seller_id: params.sellerId,
        last_message_text: 'Started a conversation',
      })
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    return data as Conversation
  },

  async getUserConversations(userId: string): Promise<Conversation[]> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      return state.conversations
        .filter((c) => c.buyer_id === userId || c.seller_id === userId)
        .map((c) => {
          const listing = state.listings.find((l) => l.id === c.listing_id)
          const buyer = state.profiles.find((p) => p.id === c.buyer_id)
          const seller = state.profiles.find((p) => p.id === c.seller_id)
          const unread_count = state.messages.filter(
            (m) => m.conversation_id === c.id && m.sender_id !== userId && !m.is_read
          ).length
          return { ...c, listing, buyer, seller, unread_count }
        })
        .sort(
          (a, b) =>
            new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
        )
    }

    const { data, error } = await supabase!
      .from('conversations')
      .select(
        `
        *,
        listing:listings(*),
        buyer:profiles!conversations_buyer_id_fkey(*),
        seller:profiles!conversations_seller_id_fkey(*)
      `
      )
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order('last_message_at', { ascending: false })

    if (error) throw new Error(error.message)

    const conversations = (data ?? []) as Conversation[]
    if (conversations.length === 0) return []

    const convIds = conversations.map((c) => c.id)
    const { data: unreadRows } = await supabase!
      .from('messages')
      .select('conversation_id')
      .in('conversation_id', convIds)
      .neq('sender_id', userId)
      .eq('is_read', false)

    const unreadMap = new Map<string, number>()
    for (const row of unreadRows ?? []) {
      const cid = row.conversation_id as string
      unreadMap.set(cid, (unreadMap.get(cid) ?? 0) + 1)
    }

    return conversations.map((c) => ({
      ...c,
      listing: c.listing ? { ...c.listing, price: Number(c.listing.price) } : undefined,
      unread_count: unreadMap.get(c.id) ?? 0,
    }))
  },

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      return state.messages
        .filter((m) => m.conversation_id === conversationId)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    }

    const { data, error } = await supabase!
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as ChatMessage[]
  },

  async sendMessage(conversationId: string, senderId: string, body: string): Promise<ChatMessage> {
    const trimmed = body.trim()
    if (!trimmed) throw new Error('Message cannot be empty')

    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const sender = state.profiles.find((p) => p.id === senderId)
      if (sender?.is_blocked) {
        throw new Error('Blocked users cannot send messages.')
      }
      const nowIso = new Date().toISOString()
      const msg: ChatMessage = {
        id: `msg-${crypto.randomUUID()}`,
        conversation_id: conversationId,
        sender_id: senderId,
        body: trimmed,
        is_read: false,
        created_at: nowIso,
      }
      state.messages.push(msg)
      const convIndex = state.conversations.findIndex((c) => c.id === conversationId)
      if (convIndex !== -1) {
        state.conversations[convIndex] = {
          ...state.conversations[convIndex],
          last_message_text: trimmed.slice(0, 140),
          last_message_at: nowIso,
        }
      }
      saveDemoState(state)
      return msg
    }

    const { data, error } = await supabase!
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        body: trimmed,
      })
      .select('*')
      .single()

    if (error) throw new Error(error.message)
    return data as ChatMessage
  },

  async markConversationRead(conversationId: string, readerId: string): Promise<void> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      let changed = false
      state.messages = state.messages.map((m) => {
        if (m.conversation_id === conversationId && m.sender_id !== readerId && !m.is_read) {
          changed = true
          return { ...m, is_read: true }
        }
        return m
      })
      if (changed) saveDemoState(state)
      return
    }

    await supabase!
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', readerId)
      .eq('is_read', false)
  },

  subscribeToRealtime(onChange: () => void): () => void {
    if (!this.isLiveSupabase()) {
      const handleLocal = () => onChange()
      window.addEventListener(LOCAL_EVENT_NAME, handleLocal)

      let channel: BroadcastChannel | null = null
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(DEMO_CHANNEL_NAME)
        channel.onmessage = () => onChange()
      }

      const handleStorage = (e: StorageEvent) => {
        if (e.key === DEMO_STORAGE_KEY) onChange()
      }
      window.addEventListener('storage', handleStorage)

      return () => {
        window.removeEventListener(LOCAL_EVENT_NAME, handleLocal)
        window.removeEventListener('storage', handleStorage)
        channel?.close()
      }
    }

    const channel = supabase!
      .channel(`campuswheels-rt-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wishlists' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, onChange)
      .subscribe()

    return () => {
      void supabase!.removeChannel(channel)
    }
  },

  // ---------------------------------------------------------------------------
  // REPORTS & ADMIN MODERATION
  // ---------------------------------------------------------------------------
  async reportListing(listingId: string, reporterId: string, reason: string): Promise<void> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      const already = state.reports.some(
        (r) => r.listing_id === listingId && r.reporter_id === reporterId
      )
      if (already) {
        throw new Error('You have already reported this listing.')
      }
      state.reports.push({
        id: `rep-${crypto.randomUUID()}`,
        listing_id: listingId,
        reporter_id: reporterId,
        reason: reason.trim() || 'Spam or inappropriate listing',
        created_at: new Date().toISOString(),
      })
      saveDemoState(state)
      return
    }

    const { error } = await supabase!.from('reports').insert({
      listing_id: listingId,
      reporter_id: reporterId,
      reason: reason.trim() || 'Spam or inappropriate listing',
    })
    if (error) throw new Error(error.message)
  },

  async getAllProfiles(): Promise<UserProfile[]> {
    if (!this.isLiveSupabase()) {
      return [...loadDemoState().profiles].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    }

    const { data, error } = await supabase!
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as UserProfile[]
  },

  async getAllReports(): Promise<ListingReport[]> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      return state.reports.map((r) => ({
        ...r,
        reporter: state.profiles.find((p) => p.id === r.reporter_id),
        listing: state.listings.find((l) => l.id === r.listing_id),
      }))
    }

    const { data, error } = await supabase!
      .from('reports')
      .select('*, reporter:profiles(*), listing:listings(*)')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as ListingReport[]
  },

  async adminRemoveSpamListing(listingId: string, reason: string): Promise<void> {
    await this.updateListing(listingId, {
      status: 'removed',
      removed_reason: reason.trim() || 'Removed by campus admin (spam / policy violation)',
    })
  },

  async adminToggleBlockUser(userId: string, block: boolean): Promise<void> {
    if (!this.isLiveSupabase()) {
      const state = loadDemoState()
      state.profiles = state.profiles.map((p) =>
        p.id === userId ? { ...p, is_blocked: block } : p
      )
      saveDemoState(state)
      return
    }

    const { error } = await supabase!
      .from('profiles')
      .update({ is_blocked: block })
      .eq('id', userId)

    if (error) throw new Error(error.message)
  },
}
