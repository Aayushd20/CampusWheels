import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'
import { marketplaceService } from '../services/marketplaceService'
import type { Conversation, Listing, UserProfile } from '../types/marketplace'

export interface ToastMessage {
  id: string
  text: string
  tone: 'success' | 'error' | 'info'
}

interface MarketplaceContextValue {
  user: UserProfile | null
  loading: boolean
  isLiveSupabase: boolean
  listings: Listing[]
  wishlistIds: string[]
  conversations: Conversation[]
  unreadCount: number
  demoProfiles: UserProfile[]
  toasts: ToastMessage[]
  feedResetTick: number
  resetFeedFilters: () => void
  notify: (text: string, tone?: ToastMessage['tone']) => void
  dismissToast: (id: string) => void
  refreshAll: () => Promise<void>
  toggleWishlist: (listingId: string) => Promise<void>
  switchDemoUser: (userId: string) => Promise<void>
  resetDemo: () => Promise<void>
  signOut: () => Promise<void>
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null)

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [listings, setListings] = useState<Listing[]>([])
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [demoProfiles, setDemoProfiles] = useState<UserProfile[]>([])
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [feedResetTick, setFeedResetTick] = useState(0)
  const syncTimerRef = useRef<number | null>(null)

  const isLiveSupabase = marketplaceService.isLiveSupabase()

  const resetFeedFilters = useCallback(() => {
    setFeedResetTick((t) => t + 1)
  }, [])

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, text, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const refreshAll = useCallback(async () => {
    try {
      const profile = await marketplaceService.getCurrentProfile()
      setUser(profile)

      if (!isLiveSupabase) {
        setDemoProfiles(marketplaceService.getDemoProfiles())
      }

      const [feed, wishlist, convs] = await Promise.all([
        marketplaceService.getListings(),
        profile ? marketplaceService.getWishlistIds(profile.id) : Promise.resolve([]),
        profile ? marketplaceService.getUserConversations(profile.id) : Promise.resolve([]),
      ])

      setListings(feed)
      setWishlistIds(wishlist)
      setConversations(convs)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load marketplace data'
      notify(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [isLiveSupabase, notify])

  const scheduleRefresh = useCallback(() => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current)
    }
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null
      void refreshAll()
    }, 120)
  }, [refreshAll])

  useEffect(() => {
    void refreshAll()
  }, [refreshAll])

  useEffect(() => {
    const unsubscribeRealtime = marketplaceService.subscribeToRealtime(scheduleRefresh)

    let unsubscribeAuth: (() => void) | undefined
    if (isLiveSupabase && supabase) {
      const { data } = supabase.auth.onAuthStateChange(() => {
        void refreshAll()
      })
      unsubscribeAuth = () => data.subscription.unsubscribe()
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshAll()
      }
    }
    const handleFocus = () => {
      void refreshAll()
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', handleFocus)

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current)
      }
      unsubscribeRealtime()
      unsubscribeAuth?.()
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', handleFocus)
    }
  }, [isLiveSupabase, refreshAll, scheduleRefresh])

  const toggleWishlist = useCallback(
    async (listingId: string) => {
      if (!user) {
        notify('Sign in with your college email to save items.', 'info')
        return
      }
      const currentlySaved = wishlistIds.includes(listingId)
      setWishlistIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== listingId) : [...prev, listingId]
      )
      try {
        const saved = await marketplaceService.toggleWishlist(user.id, listingId, currentlySaved)
        notify(saved ? 'Added to your wishlist!' : 'Removed from wishlist.', 'success')
      } catch (err) {
        setWishlistIds((prev) =>
          currentlySaved ? [...prev, listingId] : prev.filter((id) => id !== listingId)
        )
        notify(err instanceof Error ? err.message : 'Could not update wishlist', 'error')
      }
    },
    [notify, user, wishlistIds]
  )

  const switchDemoUser = useCallback(
    async (userId: string) => {
      try {
        const switched = marketplaceService.switchDemoUser(userId)
        notify(`Switched to ${switched.full_name}`, 'info')
        await refreshAll()
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Cannot switch user', 'error')
      }
    },
    [notify, refreshAll]
  )

  const resetDemo = useCallback(async () => {
    marketplaceService.resetDemoStore()
    notify('Demo campus data reset to defaults.', 'success')
    await refreshAll()
  }, [notify, refreshAll])

  const signOut = useCallback(async () => {
    await marketplaceService.signOut()
    setUser(null)
    setWishlistIds([])
    setConversations([])
    notify('Signed out.', 'info')
    await refreshAll()
  }, [notify, refreshAll])

  const unreadCount = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unread_count ?? 0), 0),
    [conversations]
  )

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      user,
      loading,
      isLiveSupabase,
      listings,
      wishlistIds,
      conversations,
      unreadCount,
      demoProfiles,
      toasts,
      feedResetTick,
      resetFeedFilters,
      notify,
      dismissToast,
      refreshAll,
      toggleWishlist,
      switchDemoUser,
      resetDemo,
      signOut,
    }),
    [
      user,
      loading,
      isLiveSupabase,
      listings,
      wishlistIds,
      conversations,
      unreadCount,
      demoProfiles,
      toasts,
      feedResetTick,
      resetFeedFilters,
      notify,
      dismissToast,
      refreshAll,
      toggleWishlist,
      switchDemoUser,
      resetDemo,
      signOut,
    ]
  )

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext)
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider')
  }
  return ctx
}
