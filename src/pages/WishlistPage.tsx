import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { ListingCard } from '../components/ListingCard'
import { useMarketplace } from '../context/MarketplaceContext'

export function WishlistPage() {
  const { user, listings, wishlistIds } = useMarketplace()

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <Heart className="mx-auto h-10 w-10 text-[#475569]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            Sign in to save items
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Tap the heart on any campus listing to keep track of deals you love.
          </p>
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

  const savedItems = listings.filter((item) => wishlistIds.includes(item.id))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <BackButton />
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Saved Wishlist
          </h1>
          <p className="text-xs font-medium text-[#64748B]">
            <span className="font-price">{savedItems.length}</span> saved{' '}
            {savedItems.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          Browse Feed
        </Link>
      </div>

      {savedItems.length === 0 ? (
        <div className="minimal-card rounded-2xl p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#0F172A]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Save bikes, textbooks, or dorm gear to check back later.
          </p>
          <Link
            to="/"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Explore Listings
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {savedItems.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  )
}
