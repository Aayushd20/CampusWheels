import { Check, Heart, MapPin, ShieldCheck, ShoppingCart, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CONDITION_BADGE,
  formatPrice,
  formatTimeAgo,
  getCategoryMeta,
} from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import type { Listing } from '../types/marketplace'

interface ListingCardProps {
  listing: Listing
}

export function ListingCard({ listing }: ListingCardProps) {
  const { user, wishlistIds, toggleWishlist, addToCart, isInCart } = useMarketplace()
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)
  const isSaved = wishlistIds.includes(listing.id)
  const inCart = isInCart(listing.id)
  const isOwnListing = Boolean(user && listing.seller_id === user.id)
  const categoryMeta = getCategoryMeta(listing.category)
  const isSold = listing.status === 'sold'
  const coverImage = !imgError ? listing.images[0] : undefined

  // Clean simulated campus savings comparison (for realistic Flipkart-style card display)
  const mrp = listing.price > 100 ? Math.round((listing.price * 1.32) / 10) * 10 : 0
  const discountPct = mrp > listing.price ? Math.round(((mrp - listing.price) / mrp) * 100) : 0

  return (
    <article className="minimal-card minimal-card-hover group relative flex flex-col overflow-hidden rounded-2xl">
      {/* Flipkart-style clean image stage */}
      <Link
        to={`/items/${listing.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b border-[#D4C4A8]/70 bg-[#F4F1DE]/60"
      >
        {coverImage ? (
          <img
            src={coverImage}
            alt={listing.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
              isSold ? 'grayscale-[55%] opacity-75' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4F1DE] text-4xl text-[#415A77]">
            {categoryMeta.emoji}
          </div>
        )}

        {/* Condition badge */}
        <span
          className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs ${
            CONDITION_BADGE[listing.condition]
          }`}
        >
          {listing.condition}
        </span>

        {/* Sold overlay */}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0D1B2A]/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-[#FFFEF9] px-4 py-1 font-display text-xs font-bold tracking-widest text-[#0D1B2A] shadow-sm">
              SOLD OUT
            </span>
          </div>
        )}
      </Link>

      {/* Wishlist heart */}
      <button
        type="button"
        onClick={() => void toggleWishlist(listing.id)}
        aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={isSaved}
        className={`absolute top-2.5 right-2.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm transition ${
          isSaved
            ? 'border-rose-200 bg-rose-50 text-rose-600'
            : 'border-[#D4C4A8] bg-[#FFFEF9]/95 text-[#1B263B] hover:border-[#415A77] hover:text-[#0D1B2A]'
        }`}
      >
        <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          {/* Category + Verified badge row */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryMeta.badge}`}
            >
              {categoryMeta.emoji} {listing.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#778D7A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#0D1B2A]">
              <ShieldCheck className="h-3 w-3 text-[#778D7A]" />
              RSCOE
            </span>
          </div>

          <Link to={`/items/${listing.id}`} className="block">
            <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-[#0D1B2A] transition-colors group-hover:text-[#415A77]">
              {listing.title}
            </h3>
          </Link>

          {/* Rating & Seller */}
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#778D7A] px-1.5 py-0.5 font-price text-[11px] font-bold text-white">
              4.8
              <Star className="h-2.5 w-2.5 fill-current" />
            </span>
            <span className="truncate font-medium text-[#415A77]">
              by {listing.seller?.full_name ?? 'RSCOE Student'}
            </span>
            <span className="ml-auto shrink-0 font-price text-[11px] text-[#778D7A]">
              {formatTimeAgo(listing.created_at)}
            </span>
          </div>

          {/* Price + MRP Discount Row */}
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="font-price text-xl font-bold text-[#0D1B2A]">
              {formatPrice(listing.price)}
            </span>
            {discountPct > 0 && (
              <>
                <span className="font-price text-xs text-[#778D7A] line-through">
                  {formatPrice(mrp)}
                </span>
                <span className="text-xs font-bold text-[#445947]">{discountPct}% off</span>
              </>
            )}
          </div>

          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#415A77]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#778D7A]" />
            <span className="truncate">Free pickup · {listing.pickup_location}</span>
          </p>
        </div>

        {/* Flipkart-style Dual Action Bar */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F4F1DE] pt-3.5">
          {isOwnListing ? (
            <Link
              to={`/edit/${listing.id}`}
              className="col-span-2 flex min-h-[38px] items-center justify-center rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-3 py-1.5 text-xs font-semibold text-[#0D1B2A] transition hover:border-[#415A77]"
            >
              Manage Your Listing
            </Link>
          ) : (
            <>
              <button
                type="button"
                disabled={isSold}
                onClick={() => (inCart ? navigate('/cart') : addToCart(listing))}
                className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  inCart
                    ? 'border-[#778D7A] bg-[#778D7A]/15 text-[#0D1B2A]'
                    : 'border-[#D4C4A8] bg-[#F4F1DE] text-[#0D1B2A] hover:border-[#0D1B2A] hover:bg-[#D4C4A8]/45'
                }`}
              >
                {inCart ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#445947]" />
                    In Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {isSold ? 'Sold Out' : 'Add to Cart'}
                  </>
                )}
              </button>

              <Link
                to={`/items/${listing.id}`}
                className="primary-btn inline-flex min-h-[38px] items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                {isSold ? 'View' : 'Buy Now'}
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
