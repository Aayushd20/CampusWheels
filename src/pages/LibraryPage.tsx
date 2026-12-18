import { BookOpen, Bookmark, Layers, Package } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { ListingCard } from '../components/ListingCard'
import { useMarketplace } from '../context/MarketplaceContext'

export function LibraryPage() {
  const { user, listings, wishlistIds } = useMarketplace()
  const [activeTab, setActiveTab] = useState<'saved' | 'books' | 'mine'>('books')

  const savedItems = listings.filter((item) => wishlistIds.includes(item.id))
  const bookAndStudyItems = listings.filter(
    (item) =>
      (item.category === 'Textbooks' || item.category === 'Study Gear') &&
      item.status !== 'removed'
  )
  const myItems = user ? listings.filter((item) => item.seller_id === user.id) : []

  const shownItems =
    activeTab === 'saved'
      ? savedItems
      : activeTab === 'mine'
        ? myItems
        : bookAndStudyItems

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <BackButton />
      {/* RSCOE Library Header */}
      <section className="minimal-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D1B2A] sm:text-3xl">
              Your Library
            </h1>
            <p className="mt-1 text-sm text-[#415A77]">
              RSCOE textbooks, saved shelf, and listed items.
            </p>
          </div>

          <Link
            to="/post"
            className="primary-btn inline-flex min-h-[42px] shrink-0 items-center rounded-full px-5 py-2 text-sm font-semibold"
          >
            + Add Book / Gear
          </Link>
        </div>

        {/* Library Sub-Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-[#F1F5F9] pt-5">
          <button
            type="button"
            aria-pressed={activeTab === 'books'}
            onClick={() => setActiveTab('books')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'books'
                ? 'border-[#0D1B2A] bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#1B263B] hover:border-[#415A77] hover:text-[#0D1B2A]'
            }`}
          >
            <Layers className="h-4 w-4" />
            RSCOE Books & Study Gear ({bookAndStudyItems.length})
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'saved'
                ? 'border-[#0D1B2A] bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#1B263B] hover:border-[#415A77] hover:text-[#0D1B2A]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            Saved Shelf ({savedItems.length})
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'mine'}
            onClick={() => setActiveTab('mine')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'mine'
                ? 'border-[#0D1B2A] bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#1B263B] hover:border-[#415A77] hover:text-[#0D1B2A]'
            }`}
          >
            <Package className="h-4 w-4" />
            My Listed Items ({myItems.length})
          </button>
        </div>
      </section>

      {/* Grid Content */}
      <div className="mt-6">
        {shownItems.length === 0 ? (
          <div className="minimal-card rounded-2xl p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#94A3B8]" />
            <h2 className="mt-3 font-display text-lg font-bold text-[#0F172A]">
              {activeTab === 'saved'
                ? 'No saved items in your library yet'
                : activeTab === 'mine'
                  ? 'You have not listed any items yet'
                  : 'No textbooks or study gear listed yet'}
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              {activeTab === 'saved'
                ? 'Tap the heart icon on any RSCOE listing to keep it in your library.'
                : 'Post your semester textbooks, calculators, or lab gear for RSCOE juniors.'}
            </p>
            <Link
              to={activeTab === 'saved' ? '/' : '/post'}
              className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
            >
              {activeTab === 'saved' ? 'Explore RSCOE Feed' : 'Post Textbooks / Gear'}
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shownItems.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
