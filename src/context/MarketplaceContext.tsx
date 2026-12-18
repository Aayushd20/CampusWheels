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
import type { CartItem, Conversation, Listing, UserProfile } from '../types/marketplace'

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
  cartItems: CartItem[]
  cartCount: number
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
  addToCart: (listing: Listing) => void
  removeFromCart: (listingId: string) => void
  updateCartQty: (listingId: string, quantity: number) => void
  clearCart: () => void
  isInCart: (listingId: string) => boolean
  switchDemoUser: (userId: string) => Promise<void>
  resetDemo: () => Promise<void>
  signOut: () => Promise<void>
}

const CART_STORAGE_PREFIX = 'campuswheels_cart_v1_'

function loadStoredCart(userId: string | null): CartItem[] {
  try {
    const key = `${CART_STORAGE_PREFIX}${userId ?? 'guest'}`
    const raw = localStorage.getItem(key)
    if (!raw) return []
    return JSON.parse(raw) as CartItem[]
  } catch {
    return []
  }
}

function saveStoredCart(userId: string | null, items: CartItem[]): void {
  try {
    const key = `${CART_STORAGE_PREFIX}${userId ?? 'guest'}`
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // Ignore storage quota errors
  }
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null)

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [listings, setListings] = useState<Listing[]>([])
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadStoredCart(null))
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

      // Keep cart synced with latest listing availability/prices
      setCartItems(loadStoredCart(profile?.id ?? null).filter((ci) => {
        const fresh = feed.find((f) => f.id === ci.listing.id)
        return fresh ? fresh.status === 'available' : ci.listing.status === 'available'
      }))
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

  const addToCart = useCallback(
    (listing: Listing) => {
      if (listing.status === 'sold') {
        notify('This item has already been sold.', 'error')
        return
      }
      if (user && listing.seller_id === user.id) {
        notify('You cannot add your own listing to cart.', 'info')
        return
      }
      setCartItems((prev) => {
        const existing = prev.find((item) => item.listing.id === listing.id)
        const next = existing
          ? prev.map((item) =>
              item.listing.id === listing.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          : [...prev, { listing, quantity: 1, addedAt: new Date().toISOString() }]
        saveStoredCart(user?.id ?? null, next)
        return next
      })
      notify(`Added "${listing.title}" to cart!`, 'success')
    },
    [notify, user]
  )

  const removeFromCart = useCallback(
    (listingId: string) => {
      setCartItems((prev) => {
        const next = prev.filter((item) => item.listing.id !== listingId)
        saveStoredCart(user?.id ?? null, next)
        return next
      })
      notify('Removed from cart.', 'info')
    },
    [notify, user]
  )

  const updateCartQty = useCallback(
    (listingId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(listingId)
        return
      }
      setCartItems((prev) => {
        const next = prev.map((item) =>
          item.listing.id === listingId ? { ...item, quantity } : item
        )
        saveStoredCart(user?.id ?? null, next)
        return next
      })
    },
    [removeFromCart, user]
  )

  const clearCart = useCallback(() => {
    setCartItems([])
    saveStoredCart(user?.id ?? null, [])
  }, [user])

  const isInCart = useCallback(
    (listingId: string) => cartItems.some((item) => item.listing.id === listingId),
    [cartItems]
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

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  )

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      user,
      loading,
      isLiveSupabase,
      listings,
      wishlistIds,
      cartItems,
      cartCount,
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
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      isInCart,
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
      cartItems,
      cartCount,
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
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      isInCart,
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
