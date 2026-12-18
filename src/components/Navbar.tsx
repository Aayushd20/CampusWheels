import {
  Bike,
  BookOpen,
  Compass,
  Heart,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShoppingCart,
  User as UserIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useMarketplace } from '../context/MarketplaceContext'
import { AvatarBadge } from './AvatarBadge'

export function Navbar() {
  const {
    user,
    isLiveSupabase,
    unreadCount,
    wishlistIds,
    cartCount,
    demoProfiles,
    resetFeedFilters,
    switchDemoUser,
    resetDemo,
    signOut,
  } = useMarketplace()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!menuOpen) return
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all xl:px-3 xl:py-2 xl:text-[13px] ${
      isActive
        ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-[0_6px_14px_-4px_rgba(13,27,42,0.42)]'
        : 'text-[#1B263B] hover:bg-[#F4F1DE] hover:text-[#0D1B2A]'
    }`

  const mobileTabClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
      isActive ? 'text-[#0D1B2A]' : 'text-[#415A77] hover:text-[#0D1B2A]'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#D4C4A8] bg-[#FFFEF9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <Link to="/" onClick={resetFeedFilters} className="flex items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-[0_6px_14px_-4px_rgba(13,27,42,0.42)]">
                <Bike className="h-5 w-5" />
              </div>
              <div className="whitespace-nowrap">
                <span className="font-display text-lg font-bold tracking-tight text-[#0D1B2A]">
                  Campus
                  <span className="bg-gradient-to-r from-[#1B263B] via-[#415A77] to-[#778D7A] bg-clip-text text-transparent">
                    Wheels
                  </span>
                </span>
                <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#415A77]">
                  RSCOE
                </span>
              </div>
            </Link>
          </div>

          {/* Center Navigation: Capsule Bar with Cart, Your Library & User tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-[#D4C4A8] bg-[#F4F1DE]/75 p-1"
          >
            <NavLink to="/" end onClick={resetFeedFilters} className={navLinkClass}>
              <Compass className="h-3.5 w-3.5" />
              Explore
            </NavLink>
            <NavLink to="/library" className={navLinkClass}>
              <BookOpen className="h-3.5 w-3.5" />
              Your Library
            </NavLink>
            <NavLink to="/wishlist" className={navLinkClass}>
              <Heart className="h-3.5 w-3.5" />
              Wishlist
              {wishlistIds.length > 0 && (
                <span className="font-price rounded-full bg-[#D4C4A8] px-1.5 py-0.2 text-[10px] font-semibold text-[#0D1B2A]">
                  {wishlistIds.length}
                </span>
              )}
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              <ShoppingCart className="h-3.5 w-3.5" />
              Cart
              {cartCount > 0 && (
                <span className="font-price rounded-full bg-[#778D7A] px-1.5 py-0.2 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </NavLink>
            <NavLink to="/inbox" className={navLinkClass}>
              <MessageCircle className="h-3.5 w-3.5" />
              Inbox
              {unreadCount > 0 && (
                <span className="font-price rounded-full bg-[#415A77] px-1.5 py-0.2 text-[10px] font-semibold text-[#F4F1DE]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
            <NavLink to="/my-listings" className={navLinkClass}>
              <Package className="h-3.5 w-3.5" />
              Listings
            </NavLink>
            <NavLink to="/user" className={navLinkClass}>
              <UserIcon className="h-3.5 w-3.5" />
              User
            </NavLink>
            {user?.is_admin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Compact Cart icon on tablet/mobile header */}
            <Link
              to="/cart"
              aria-label="Open Cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#D4C4A8] bg-[#FFFEF9] text-[#0D1B2A] lg:hidden"
            >
              <ShoppingCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="font-price absolute -top-1 -right-1 rounded-full bg-[#0D1B2A] px-1.5 text-[10px] font-bold text-[#F4F1DE]">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/post"
              className="primary-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Sell Item</span>
              <span className="sm:hidden">Sell</span>
            </Link>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="Open account menu"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[#D4C4A8] bg-white py-1 pr-2.5 pl-1 transition hover:border-[#415A77]"
                >
                  <AvatarBadge profile={user} size="sm" />
                  <div className="hidden xl:block text-left">
                    <p className="max-w-[92px] truncate text-xs font-semibold text-[#0D1B2A]">
                      {user.full_name}
                    </p>
                    <p className="text-[10px] font-semibold text-[#415A77]">
                      {user.is_admin ? 'Admin' : user.campus_name}
                    </p>
                  </div>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="minimal-card absolute right-0 mt-2 w-72 rounded-2xl p-3.5 z-50 shadow-lg"
                  >
                    <div className="border-b border-[#D4C4A8]/70 pb-3">
                      <p className="font-display text-sm font-bold text-[#0D1B2A]">
                        {user.full_name}
                      </p>
                      <p className="truncate text-xs text-[#415A77]">{user.email}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded-full bg-[#F4F1DE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B263B]">
                          {user.dorm_or_major}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#778D7A]/40 bg-[#778D7A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#0D1B2A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#778D7A]" />
                          {isLiveSupabase ? 'Cloud Live' : 'Demo'}
                        </span>
                      </div>
                    </div>

                    {/* Quick links for mobile/tablet */}
                    <div className="my-2.5 grid grid-cols-2 gap-1.5 lg:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          navigate('/library')
                        }}
                        className="min-h-[38px] rounded-xl bg-[#F4F1DE]/70 px-3 py-1.5 text-left text-xs font-semibold text-[#0D1B2A]"
                      >
                        Your Library
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          navigate('/cart')
                        }}
                        className="min-h-[38px] rounded-xl bg-[#F4F1DE]/70 px-3 py-1.5 text-left text-xs font-semibold text-[#0D1B2A]"
                      >
                        Cart ({cartCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          navigate('/wishlist')
                        }}
                        className="min-h-[38px] rounded-xl bg-[#F4F1DE]/70 px-3 py-1.5 text-left text-xs font-semibold text-[#0D1B2A]"
                      >
                        Wishlist ({wishlistIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false)
                          navigate('/my-listings')
                        }}
                        className="min-h-[38px] rounded-xl bg-[#F4F1DE]/70 px-3 py-1.5 text-left text-xs font-semibold text-[#0D1B2A]"
                      >
                        My Listings
                      </button>
                      {user.is_admin && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false)
                            navigate('/admin')
                          }}
                          className="col-span-2 min-h-[38px] rounded-xl bg-[#0D1B2A] px-3 py-1.5 text-left text-xs font-semibold text-[#F4F1DE]"
                        >
                          Admin Safety Panel
                        </button>
                      )}
                    </div>

                    {!isLiveSupabase && demoProfiles.length > 0 && (
                      <div className="my-2.5 border-t border-[#D4C4A8]/70 pt-2.5">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#415A77]">
                          Switch RSCOE Demo Account
                        </p>
                        <div className="space-y-1">
                          {demoProfiles.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              disabled={p.is_blocked}
                              onClick={() => {
                                setMenuOpen(false)
                                void switchDemoUser(p.id)
                              }}
                              className={`flex min-h-[36px] w-full cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-semibold transition ${
                                p.id === user.id
                                  ? 'bg-[#0D1B2A] text-[#F4F1DE]'
                                  : p.is_blocked
                                    ? 'cursor-not-allowed bg-slate-50 text-slate-400 line-through'
                                    : 'text-[#1B263B] hover:bg-[#F4F1DE]'
                              }`}
                            >
                              <span className="truncate">{p.full_name}</span>
                              <span className="ml-2 shrink-0 text-[10px] opacity-80">
                                {p.is_blocked ? 'Blocked' : p.is_admin ? 'Admin' : p.campus_name}
                              </span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false)
                            void resetDemo()
                          }}
                          className="mt-2.5 flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4C4A8] bg-[#F4F1DE]/70 py-1.5 text-xs font-semibold text-[#1B263B] hover:border-[#415A77]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset Demo Data
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        void signOut()
                      }}
                      className="mt-2 flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-4 py-1.5 text-sm font-semibold text-[#0D1B2A] hover:border-[#415A77]"
              >
                Log In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center border-t border-[#D4C4A8] bg-[#FFFEF9]/95 px-2 pb-safe backdrop-blur-md lg:hidden"
      >
        <NavLink to="/" end onClick={resetFeedFilters} className={mobileTabClass}>
          <Compass className="h-5 w-5" />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/library" className={mobileTabClass}>
          <BookOpen className="h-5 w-5" />
          <span>Library</span>
        </NavLink>
        <NavLink to="/cart" className={mobileTabClass}>
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 rounded-full bg-[#0D1B2A] px-1 text-[9px] font-bold text-[#F4F1DE]">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </NavLink>
        <NavLink to="/inbox" className={mobileTabClass}>
          <div className="relative">
            <MessageCircle className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-2 rounded-full bg-[#415A77] px-1 text-[9px] font-bold text-[#F4F1DE]">
                {unreadCount}
              </span>
            )}
          </div>
          <span>Inbox</span>
        </NavLink>
        <NavLink to="/user" className={mobileTabClass}>
          <UserIcon className="h-5 w-5" />
          <span>User</span>
        </NavLink>
      </nav>
    </>
  )
}
