import {
  Ban,
  CheckCircle2,
  Flag,
  Layers,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AvatarBadge } from '../components/AvatarBadge'
import { BackButton } from '../components/BackButton'
import { formatPrice, formatTimeAgo } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { Listing, ListingReport, UserProfile } from '../types/marketplace'

export function AdminPage() {
  const { user, refreshAll, notify } = useMarketplace()
  const [tab, setTab] = useState<'listings' | 'users'>('listings')
  const [allListings, setAllListings] = useState<Listing[]>([])
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [reports, setReports] = useState<ListingReport[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadAdminData = useCallback(async () => {
    setLoading(true)
    try {
      const [l, p, r] = await Promise.all([
        marketplaceService.getListings({ includeRemoved: true }),
        marketplaceService.getAllProfiles(),
        marketplaceService.getAllReports(),
      ])
      setAllListings(l)
      setProfiles(p)
      setReports(r)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load admin data', 'error')
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => {
    if (user?.is_admin) {
      void loadAdminData()
    } else {
      setLoading(false)
    }
  }, [loadAdminData, user?.is_admin])

  if (!user?.is_admin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            Admin Access Required
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Only campus marketplace admins can access spam removal and user blocking controls.
          </p>
          <Link
            to="/"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  async function handleRemoveSpam(listing: Listing) {
    setBusyId(listing.id)
    try {
      await marketplaceService.adminRemoveSpamListing(
        listing.id,
        'Removed by campus admin (spam / policy violation)'
      )
      await Promise.all([loadAdminData(), refreshAll()])
      notify(`Removed "${listing.title}" from feed.`, 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to remove listing', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleRestoreListing(listing: Listing) {
    setBusyId(listing.id)
    try {
      await marketplaceService.updateListing(listing.id, {
        status: 'available',
        removed_reason: null,
      })
      await Promise.all([loadAdminData(), refreshAll()])
      notify(`Restored "${listing.title}".`, 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to restore listing', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteForever(listing: Listing) {
    if (!window.confirm(`Permanently delete "${listing.title}"?`)) return
    setBusyId(listing.id)
    try {
      await marketplaceService.deleteListing(listing.id)
      await Promise.all([loadAdminData(), refreshAll()])
      notify('Listing permanently deleted.', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete listing', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleToggleBlock(target: UserProfile) {
    if (target.id === user?.id) {
      notify('You cannot block your own admin account.', 'error')
      return
    }
    setBusyId(target.id)
    try {
      await marketplaceService.adminToggleBlockUser(target.id, !target.is_blocked)
      await Promise.all([loadAdminData(), refreshAll()])
      notify(
        !target.is_blocked
          ? `Blocked ${target.full_name} and hid their listings.`
          : `Unblocked ${target.full_name}.`,
        'success'
      )
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update user status', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const q = search.trim().toLowerCase()
  const filteredListings = allListings
    .filter((item) => {
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.seller?.email ?? '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => (b.report_count ?? 0) - (a.report_count ?? 0))

  const filteredUsers = profiles.filter((p) => {
    if (!q) return true
    return (
      p.full_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.campus_name.toLowerCase().includes(q)
    )
  })

  const flaggedCount = allListings.filter(
    (l) => (l.report_count ?? 0) > 0 && l.status !== 'removed'
  ).length
  const blockedCount = profiles.filter((p) => p.is_blocked).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <BackButton />
      {/* Minimalist Moderation Header */}
      <div className="minimal-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D1B2A] sm:text-3xl">
              Admin Safety Panel
            </h1>
            <p className="mt-1 text-sm text-[#415A77]">
              Moderate reported listings and manage blocked accounts.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-center">
              <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Flag className="h-3.5 w-3.5" />
              </div>
              <p className="font-price text-xl font-bold text-[#0F172A]">{flaggedCount}</p>
              <p className="text-[11px] font-medium text-[#64748B]">Flagged</p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-center">
              <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-[#2563EB]">
                <Layers className="h-3.5 w-3.5" />
              </div>
              <p className="font-price text-xl font-bold text-[#0F172A]">
                {allListings.length}
              </p>
              <p className="text-[11px] font-medium text-[#64748B]">Listings</p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-center">
              <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                <Ban className="h-3.5 w-3.5" />
              </div>
              <p className="font-price text-xl font-bold text-[#0F172A]">{blockedCount}</p>
              <p className="text-[11px] font-medium text-[#64748B]">Blocked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Pill Tabs + Search */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-1">
          <button
            type="button"
            aria-pressed={tab === 'listings'}
            onClick={() => setTab('listings')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === 'listings'
                ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                : 'text-[#1B263B] hover:text-[#0D1B2A]'
            }`}
          >
            <Flag className="h-4 w-4" />
            Listings & Spam ({allListings.length})
          </button>
          <button
            type="button"
            aria-pressed={tab === 'users'}
            onClick={() => setTab('users')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === 'users'
                ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                : 'text-[#1B263B] hover:text-[#0D1B2A]'
            }`}
          >
            <Users className="h-4 w-4" />
            Students & Blocklist ({profiles.length})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-3.5 left-4 h-4 w-4 text-[#64748B]" />
          <input
            type="search"
            aria-label="Filter moderation items"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === 'listings' ? 'Filter listings or seller email...' : 'Search students...'
            }
            className="input-clean min-h-[42px] w-full rounded-full py-2 pr-4 pl-10 text-xs font-medium"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      ) : tab === 'listings' ? (
        <div className="mt-5 space-y-3">
          {filteredListings.map((item) => {
            const itemReports = reports.filter((r) => r.listing_id === item.id)
            const isRemoved = item.status === 'removed'
            const isBusy = busyId === item.id
            const isFlagged = itemReports.length > 0 && !isRemoved
            return (
              <div
                key={item.id}
                className={`minimal-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isFlagged ? 'border-rose-300 bg-rose-50/40' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]">
                    {item.images[0] && (
                      <img src={item.images[0]} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          isRemoved
                            ? 'bg-slate-200 text-slate-700'
                            : item.status === 'sold'
                              ? 'bg-slate-100 text-slate-700'
                              : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {item.status}
                      </span>
                      {itemReports.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          <Flag className="h-3 w-3" />
                          {itemReports.length} {itemReports.length === 1 ? 'Report' : 'Reports'}
                        </span>
                      )}
                      <span className="font-price text-xs text-[#64748B]">
                        {formatTimeAgo(item.created_at)}
                      </span>
                    </div>

                    <Link
                      to={`/items/${item.id}`}
                      className="mt-1.5 block font-display text-base font-bold text-[#0F172A] hover:text-[#2563EB]"
                    >
                      {item.title} ·{' '}
                      <span className="font-price text-[#0F172A]">{formatPrice(item.price)}</span>
                    </Link>

                    <p className="text-xs text-[#64748B]">
                      Seller: <span className="font-semibold text-[#0F172A]">{item.seller?.full_name}</span>{' '}
                      ({item.seller?.email})
                    </p>

                    {itemReports.length > 0 && (
                      <p className="mt-1 text-xs font-semibold text-rose-700">
                        Reason: {itemReports.map((r) => r.reason).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isRemoved ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRemoveSpam(item)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Remove Spam
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRestoreListing(item)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Restore
                    </button>
                  )}

                  {item.seller && !item.seller.is_admin && (
                    <button
                      type="button"
                      disabled={busyId === item.seller.id}
                      onClick={() => void handleToggleBlock(item.seller!)}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                        item.seller.is_blocked
                          ? 'border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" />
                      {item.seller.is_blocked ? 'Unblock Seller' : 'Block Seller'}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label="Delete listing permanently"
                    disabled={isBusy}
                    onClick={() => void handleDeleteForever(item)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-rose-600 transition hover:bg-rose-600 hover:text-white"
                    title="Delete permanently"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-5 grid gap-3.5 md:grid-cols-2">
          {filteredUsers.map((p) => {
            const isBusy = busyId === p.id
            return (
              <div
                key={p.id}
                className={`minimal-card flex items-center justify-between gap-3 rounded-2xl p-4 ${
                  p.is_blocked ? 'border-rose-300 bg-rose-50/40' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <AvatarBadge profile={p} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-sm font-bold text-[#0F172A]">
                        {p.full_name}
                      </p>
                      {p.is_admin && (
                        <span className="rounded-full bg-[#0F172A] px-2 py-0.5 text-[10px] font-semibold text-white">
                          ADMIN
                        </span>
                      )}
                      {p.is_blocked && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          BLOCKED
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#475569]">{p.email}</p>
                    <p className="truncate text-[11px] text-[#64748B]">
                      {p.dorm_or_major} · {p.campus_name}
                    </p>
                  </div>
                </div>

                {!p.is_admin && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleBlock(p)}
                    className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition ${
                      p.is_blocked
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-rose-600 hover:bg-rose-700'
                    }`}
                  >
                    {p.is_blocked ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Unblock
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" />
                        Block User
                      </>
                    )}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
