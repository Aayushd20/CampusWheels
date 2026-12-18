import { CheckCircle2, Heart, MapPin, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { formatPrice, getCategoryMeta } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'

export function CartPage() {
  const {
    user,
    cartItems,
    cartCount,
    removeFromCart,
    updateCartQty,
    clearCart,
    toggleWishlist,
    wishlistIds,
    refreshAll,
    notify,
  } = useMarketplace()
  const navigate = useNavigate()
  const [checkingOut, setCheckingOut] = useState(false)

  const subtotal = cartItems.reduce((sum, item) => sum + item.listing.price * item.quantity, 0)

  async function handleRequestCampusPickup() {
    if (!user) {
      navigate('/auth')
      return
    }
    if (cartItems.length === 0) return

    setCheckingOut(true)
    try {
      let firstConvId: string | null = null
      for (const item of cartItems) {
        if (item.listing.seller_id === user.id) continue
        const conv = await marketplaceService.getOrCreateConversation({
          listingId: item.listing.id,
          buyerId: user.id,
          sellerId: item.listing.seller_id,
        })
        if (!firstConvId) firstConvId = conv.id
        await marketplaceService.sendMessage(
          conv.id,
          user.id,
          `Hi! I added "${item.listing.title}" (Qty: ${item.quantity}, ${formatPrice(
            item.listing.price * item.quantity
          )}) to my CampusWheels cart and would like to coordinate pickup at ${
            item.listing.pickup_location
          }.`
        )
      }
      clearCart()
      await refreshAll()
      notify('Pickup requests sent to sellers in your Inbox!', 'success')
      navigate(firstConvId ? `/inbox/${firstConvId}` : '/inbox')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not complete cart request', 'error')
    } finally {
      setCheckingOut(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BackButton />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D1B2A] sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="text-xs font-medium text-[#415A77]">
            <span className="font-price">{cartCount}</span>{' '}
            {cartCount === 1 ? 'item' : 'items'} ready for RSCOE campus pickup
          </p>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="cursor-pointer rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-4 py-1.5 text-xs font-semibold text-[#1B263B] hover:border-rose-300 hover:text-rose-700"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="minimal-card rounded-2xl p-12 text-center">
          <ShoppingBag className="mx-auto h-11 w-11 text-[#415A77]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#0D1B2A]">
            Your CampusWheels cart is empty
          </h2>
          <p className="mt-1 text-sm text-[#415A77]">
            Add sneakers, bikes, electronics, or textbooks from the marketplace to bundle your meetup requests.
          </p>
          <Link
            to="/"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Explore Items
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Flipkart-style Cart Item Stack */}
          <div className="space-y-3.5 lg:col-span-8">
            {cartItems.map(({ listing, quantity }) => {
              const cat = getCategoryMeta(listing.category)
              const saved = wishlistIds.includes(listing.id)
              return (
                <div
                  key={listing.id}
                  className="minimal-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/items/${listing.id}`}
                    className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-[#D4C4A8] bg-[#F4F1DE] sm:w-32"
                  >
                    {listing.images[0] ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl">
                        {cat.emoji}
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B263B]">
                        {cat.emoji} {listing.category}
                      </span>
                      <span className="font-price text-base font-bold text-[#0D1B2A]">
                        {formatPrice(listing.price * quantity)}
                      </span>
                    </div>

                    <Link
                      to={`/items/${listing.id}`}
                      className="mt-1.5 block font-display text-base font-bold text-[#0D1B2A] hover:text-[#415A77]"
                    >
                      {listing.title}
                    </Link>

                    <p className="mt-1 flex items-center gap-1 text-xs text-[#415A77]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#778D7A]" />
                      {listing.pickup_location} · Seller: {listing.seller?.full_name ?? 'RSCOE Student'}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-3">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center rounded-full border border-[#D4C4A8] bg-[#F4F1DE]/70 p-0.5">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQty(listing.id, quantity - 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#0D1B2A] hover:bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-price min-w-[28px] text-center text-xs font-bold text-[#0D1B2A]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQty(listing.id, quantity + 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#0D1B2A] hover:bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!saved) void toggleWishlist(listing.id)
                          removeFromCart(listing.id)
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#415A77] hover:text-[#0D1B2A]"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        Save for later
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromCart(listing.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right: Flipkart-style Price Details Summary */}
          <aside className="minimal-card rounded-2xl p-5 lg:col-span-4 lg:sticky lg:top-24">
            <h2 className="border-b border-[#D4C4A8] pb-3 font-display text-sm font-bold uppercase tracking-wider text-[#415A77]">
              Price Details
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-[#1B263B]">
                <span>Price ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
                <span className="font-price font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#1B263B]">
                <span>RSCOE Campus Pickup</span>
                <span className="font-semibold text-[#445947]">FREE</span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-[#D4C4A8] pt-3 font-display text-base font-bold text-[#0D1B2A]">
                <span>Total Amount</span>
                <span className="font-price text-lg">{formatPrice(subtotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={checkingOut}
              onClick={() => void handleRequestCampusPickup()}
              className="primary-btn mt-5 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4" />
              {checkingOut ? 'Sending Pickup Requests...' : 'Message Sellers & Reserve'}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#778D7A]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Pay directly at campus meetup · ₹0 platform fee
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
