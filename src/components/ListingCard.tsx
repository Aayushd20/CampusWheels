import { ArrowUpRight, Heart, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CONDITION_BADGE,
  formatPrice,
  formatTimeAgo,
  getCategoryMeta,
} from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import type { Listing } from '../types/marketplace'
import { AvatarBadge } from './AvatarBadge'

interface ListingCardProps {
  listing: Listing
}

export function ListingCard({ listing }: ListingCardProps) {
  const { wishlistIds, toggleWishlist } = useMarketplace()
  const [imgError, setImgError] = useState(false)
  const isSaved = wishlistIds.includes(listing.id)
  const categoryMeta = getCategoryMeta(listing.category)
  const isSold = listing.status === 'sold'
  const coverImage = !imgError ? listing.images[0] : undefined

  return (
    <article className="minimal-card minimal-card-hover group relative flex flex-col overflow-hidden rounded-2xl">
      {/* Photo container */}
      <Link
        to={`/items/${listing.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b border-[#E2E8F0] bg-[#F1F5F9]"
      >
        {coverImage ? (
          <img
            src={coverImage}
            alt={listing.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              isSold ? 'grayscale-[55%] opacity-75' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F1F5F9] text-4xl text-[#475569]">
            {categoryMeta.emoji}
          </div>
        )}

        {/* Condition pill */}
        <span
          className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            CONDITION_BADGE[listing.condition]
          }`}
        >
          {listing.condition}
        </span>

        {/* Price badge */}
        <span className="font-price absolute bottom-3 left-3 rounded-full border border-[#D4C4A8] bg-[#FFFEF9]/95 px-3 py-1 text-sm font-bold text-[#0D1B2A] shadow-sm backdrop-blur-xs">
          {formatPrice(listing.price)}
        </span>

        {/* Sold banner */}
        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-4 py-1 font-display text-xs font-bold tracking-widest text-[#0F172A] shadow-sm">
              SOLD
            </span>
          </div>
        )}
      </Link>

      {/* Wishlist toggle */}
      <button
        type="button"
        onClick={() => void toggleWishlist(listing.id)}
        aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={isSaved}
        className={`absolute top-2.5 right-2.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-sm transition ${
          isSaved
            ? 'border-rose-200 bg-rose-50 text-rose-600'
            : 'border-[#E2E8F0] bg-white/95 text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]'
        }`}
      >
        <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryMeta.badge}`}
            >
              {categoryMeta.emoji} {listing.category}
            </span>
            <span className="font-price text-[11px] font-medium text-[#64748B]">
              {formatTimeAgo(listing.created_at)}
            </span>
          </div>

          <Link to={`/items/${listing.id}`} className="block">
            <h3 className="line-clamp-2 font-display text-base font-bold text-[#0F172A] transition-colors group-hover:text-[#2563EB]">
              {listing.title}
            </h3>
          </Link>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <span className="truncate">{listing.pickup_location}</span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <AvatarBadge profile={listing.seller} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#0F172A]">
                {listing.seller?.full_name ?? 'Campus Student'}
              </p>
              <p className="truncate text-[11px] text-[#64748B]">
                {listing.seller?.campus_name ?? 'CAMPUS'}
              </p>
            </div>
          </div>
          <Link
            to={`/items/${listing.id}`}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-3 py-1 text-xs font-semibold text-[#0D1B2A] transition hover:border-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#F4F1DE]"
          >
            View
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
