import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AvatarBadge } from '../components/AvatarBadge'
import {
  CONDITION_BADGE,
  formatPrice,
  formatTimeAgo,
  getCategoryMeta,
} from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { Listing } from '../types/marketplace'

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, wishlistIds, toggleWishlist, addToCart, isInCart, refreshAll, notify } =
    useMarketplace()

  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [imgError, setImgError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportReason, setReportReason] = useState('Suspected spam or scam')

  useEffect(() => {
    let active = true
    async function load() {
      if (!id) return
      setLoading(true)
      const data = await marketplaceService.getListingById(id)
      if (active) {
        setListing(data)
        setPhotoIdx(0)
        setImgError(false)
        setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (!showReportModal) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setShowReportModal(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showReportModal])

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="minimal-card rounded-2xl p-8">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">Listing not found</h2>
          <p className="mt-2 text-sm text-[#64748B]">
            This item may have been deleted or removed by a moderator.
          </p>
          <Link
            to="/"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Back to Feed
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === listing.seller_id
  const isSaved = wishlistIds.includes(listing.id)
  const isSold = listing.status === 'sold'
  const categoryMeta = getCategoryMeta(listing.category)
  const images = listing.images.length > 0 ? listing.images : []
  const currentImg = !imgError ? images[photoIdx] : undefined

  async function handleStartChat() {
    if (!user) {
      navigate('/auth')
      return
    }
    if (!listing) return
    setBusy(true)
    try {
      const conv = await marketplaceService.getOrCreateConversation({
        listingId: listing.id,
        buyerId: user.id,
        sellerId: listing.seller_id,
      })
      await refreshAll()
      navigate(`/inbox/${conv.id}`)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not open chat', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleSold() {
    if (!listing) return
    setBusy(true)
    try {
      const nextStatus = listing.status === 'sold' ? 'available' : 'sold'
      const updated = await marketplaceService.updateListing(listing.id, { status: nextStatus })
      setListing(updated)
      await refreshAll()
      notify(nextStatus === 'sold' ? 'Marked as Sold!' : 'Listing marked Available again.', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!listing) return
    if (!window.confirm('Delete this listing permanently?')) return
    setBusy(true)
    try {
      await marketplaceService.deleteListing(listing.id)
      await refreshAll()
      notify('Listing deleted.', 'success')
      navigate('/my-listings')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete listing', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleReportSubmit() {
    if (!user || !listing) {
      navigate('/auth')
      return
    }
    setBusy(true)
    try {
      await marketplaceService.reportListing(listing.id, user.id, reportReason)
      setShowReportModal(false)
      await refreshAll()
      notify('Report submitted to campus admins. Thank you!', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not submit report', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Link
        to="/"
        className="mb-5 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#94A3B8] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Photos */}
        <div className="lg:col-span-7">
          <div className="minimal-card relative overflow-hidden rounded-2xl">
            <div className="relative aspect-[4/3] w-full bg-[#F1F5F9]">
              {currentImg ? (
                <img
                  src={currentImg}
                  alt={`${listing.title} photo ${photoIdx + 1}`}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#F1F5F9] text-6xl">
                  {categoryMeta.emoji}
                </div>
              )}

              {isSold && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/45">
                  <span className="rounded-full bg-white px-6 py-1.5 font-display text-lg font-bold tracking-widest text-[#0F172A] shadow-md">
                    SOLD
                  </span>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => {
                      setImgError(false)
                      setPhotoIdx((i) => (i - 1 + images.length) % images.length)
                    }}
                    className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#0F172A] shadow-sm hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => {
                      setImgError(false)
                      setPhotoIdx((i) => (i + 1) % images.length)
                    }}
                    className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 text-[#0F172A] shadow-sm hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto border-t border-[#E2E8F0] bg-[#F8FAFC] p-3">
                {images.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View photo ${idx + 1}`}
                    onClick={() => {
                      setImgError(false)
                      setPhotoIdx(idx)
                    }}
                    className={`h-16 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                      idx === photoIdx
                        ? 'border-[#2563EB]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Details & Actions */}
        <div className="space-y-4 lg:col-span-5">
          <div className="minimal-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${categoryMeta.badge}`}>
                {categoryMeta.emoji} {listing.category}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  CONDITION_BADGE[listing.condition]
                }`}
              >
                {listing.condition}
              </span>
              <span className="font-price ml-auto text-xs font-medium text-[#64748B]">
                Posted {formatTimeAgo(listing.created_at)}
              </span>
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold leading-snug text-[#0F172A]">
              {listing.title}
            </h1>

            <div className="mt-4 flex items-center gap-3">
              <span className="font-price text-3xl font-bold text-[#0F172A]">
                {formatPrice(listing.price)}
              </span>
              {isSold ? (
                <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-xs font-semibold text-rose-700">
                  Already Sold
                </span>
              ) : (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                  Available Now
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#334155]">
              <MapPin className="h-4 w-4 shrink-0 text-[#64748B]" />
              <span>Campus meetup: {listing.pickup_location}</span>
            </div>

            <div className="mt-5 border-t border-[#F1F5F9] pt-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                {listing.description || 'No additional description provided.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-2.5">
              {isOwner ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleSold()}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition ${
                      isSold
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-[#0F172A] hover:bg-[#1E293B]'
                    }`}
                  >
                    {isSold ? (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        Relist as Available
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Mark as Sold
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to={`/edit/${listing.id}`}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit Listing
                    </Link>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDelete()}
                      className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={isSold}
                      onClick={() => (isInCart(listing.id) ? navigate('/cart') : addToCart(listing))}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isInCart(listing.id)
                          ? 'border-[#778D7A] bg-[#778D7A]/15 text-[#0D1B2A]'
                          : 'border-[#D4C4A8] bg-[#F4F1DE] text-[#0D1B2A] hover:border-[#0D1B2A]'
                      }`}
                    >
                      {isInCart(listing.id) ? (
                        <>
                          <Check className="h-4 w-4 text-[#445947]" />
                          Go to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          {isSold ? 'Sold Out' : 'Add to Cart'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busy || isSold}
                      onClick={() => void handleStartChat()}
                      className="primary-btn flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {isSold ? 'Item Sold' : 'Chat Seller'}
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => void toggleWishlist(listing.id)}
                    className={`flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border px-5 py-2 text-sm font-semibold transition ${
                      isSaved
                        ? 'border-rose-200 bg-rose-50 text-rose-600'
                        : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#0D1B2A] hover:bg-[#F4F1DE]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                    {isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowReportModal(true)}
                    className="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-[#64748B] transition hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report spam or suspicious listing
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Seller card */}
          <div className="minimal-card flex items-center gap-3.5 rounded-2xl p-4">
            <AvatarBadge profile={listing.seller} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                Verified Student Seller
              </p>
              <p className="truncate font-display text-base font-bold text-[#0F172A]">
                {listing.seller?.full_name ?? 'Campus Student'}
              </p>
              <p className="truncate text-xs text-[#64748B]">
                {listing.seller?.dorm_or_major} · {listing.seller?.campus_name}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4 backdrop-blur-xs"
        >
          <div className="minimal-card w-full max-w-md rounded-2xl p-6 shadow-xl">
            <h3 id="report-modal-title" className="font-display text-lg font-bold text-[#0F172A]">
              Report Listing to Campus Admin
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Help keep CampusWheels safe and spam-free. Admins can remove spam listings and block bad actors.
            </p>
            <textarea
              rows={3}
              aria-label="Report reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="input-clean mt-4 w-full rounded-xl p-3 text-sm font-medium"
              placeholder="Describe why this listing violates campus marketplace guidelines..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="min-h-[40px] cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleReportSubmit()}
                className="min-h-[40px] cursor-pointer rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
