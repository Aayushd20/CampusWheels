import { CheckCircle2, Edit3, Package, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { formatPrice, formatTimeAgo, getCategoryMeta } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { Listing } from '../types/marketplace'

export function MyListingsPage() {
  const { user, listings, refreshAll, notify } = useMarketplace()
  const [busyId, setBusyId] = useState<string | null>(null)

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <Package className="mx-auto h-10 w-10 text-[#475569]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            Sign in to manage your listings
          </h2>
          <Link
            to="/auth"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Student Login
          </Link>
        </div>
      </div>
    )
  }

  const myItems = listings.filter((item) => item.seller_id === user.id)
  const activeCount = myItems.filter((i) => i.status === 'available').length
  const soldCount = myItems.filter((i) => i.status === 'sold').length

  async function handleToggleSold(item: Listing) {
    setBusyId(item.id)
    try {
      const nextStatus = item.status === 'sold' ? 'available' : 'sold'
      await marketplaceService.updateListing(item.id, { status: nextStatus })
      await refreshAll()
      notify(nextStatus === 'sold' ? 'Marked as Sold!' : 'Relisted as Available!', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update listing', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(item: Listing) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return
    setBusyId(item.id)
    try {
      await marketplaceService.deleteListing(item.id)
      await refreshAll()
      notify('Listing deleted.', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete listing', 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BackButton />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            My Listings
          </h1>
          <div className="mt-2 flex items-center gap-2 text-xs font-semibold">
            <span className="font-price rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-emerald-700">
              {activeCount} Active
            </span>
            <span className="font-price rounded-full border border-[#E2E8F0] bg-white px-3 py-0.5 text-[#475569]">
              {soldCount} Sold
            </span>
          </div>
        </div>

        <Link
          to="/post"
          className="primary-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          New Listing
        </Link>
      </div>

      {myItems.length === 0 ? (
        <div className="minimal-card rounded-2xl p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#0F172A]">
            You haven't posted anything yet
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Turn old textbooks, dorm gear, or bikes into quick cash.
          </p>
          <Link
            to="/post"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Post Your First Item
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {myItems.map((item) => {
            const cat = getCategoryMeta(item.category)
            const isSold = item.status === 'sold'
            const isBusy = busyId === item.id
            return (
              <div
                key={item.id}
                className="minimal-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/items/${item.id}`}
                    className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9]"
                  >
                    {item.images[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl">
                        {cat.emoji}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isSold
                            ? 'border border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]'
                            : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isSold ? 'SOLD' : 'AVAILABLE'}
                      </span>
                      <span className="font-price text-xs text-[#64748B]">
                        {formatTimeAgo(item.created_at)}
                      </span>
                    </div>
                    <Link
                      to={`/items/${item.id}`}
                      className="mt-1 block truncate font-display text-base font-bold text-[#0F172A] hover:text-[#2563EB]"
                    >
                      {item.title}
                    </Link>
                    <p className="font-price text-sm font-bold text-[#0F172A]">
                      {formatPrice(item.price)} ·{' '}
                      <span className="font-sans text-xs font-medium text-[#64748B]">
                        {item.pickup_location}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleSold(item)}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      isSold
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                    }`}
                  >
                    {isSold ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Relist
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark as Sold
                      </>
                    )}
                  </button>

                  <Link
                    to={`/edit/${item.id}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(item)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
