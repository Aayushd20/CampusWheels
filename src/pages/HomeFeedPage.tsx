import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { GraffitiWallBackdrop } from '../components/CampusGraffitiArt'
import { ListingCard } from '../components/ListingCard'
import { RevealSection } from '../components/ScrollEffects'
import { CATEGORIES, CONDITIONS, formatPrice, getCategoryMeta } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import type { FeedFilters } from '../types/marketplace'

const INITIAL_FILTERS: FeedFilters = {
  query: '',
  category: 'All',
  minPrice: '',
  maxPrice: '',
  condition: 'All',
  includeSold: true,
  sortBy: 'newest',
}

const PRICE_PRESETS = [
  { label: 'Under ₹500', min: '', max: '500' },
  { label: '₹500 – ₹2,500', min: '500', max: '2500' },
  { label: '₹2,500+', min: '2500', max: '' },
  { label: 'Free', min: '0', max: '0' },
]

export function HomeFeedPage() {
  const { listings, loading, feedResetTick } = useMarketplace()
  const [filters, setFilters] = useState<FeedFilters>(INITIAL_FILTERS)
  const [showMoreFilters, setShowMoreFilters] = useState(false)

  useEffect(() => {
    if (feedResetTick > 0) {
      setFilters(INITIAL_FILTERS)
      setShowMoreFilters(false)
    }
  }, [feedResetTick])

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const minP = filters.minPrice !== '' ? Number(filters.minPrice) : null
    const maxP = filters.maxPrice !== '' ? Number(filters.maxPrice) : null

    const result = listings.filter((item) => {
      if (!filters.includeSold && item.status === 'sold') return false
      if (filters.category !== 'All' && item.category !== filters.category) return false
      if (filters.condition !== 'All' && item.condition !== filters.condition) return false
      if (minP !== null && !Number.isNaN(minP) && item.price < minP) return false
      if (maxP !== null && !Number.isNaN(maxP) && item.price > maxP) return false
      if (q) {
        const hay =
          `${item.title} ${item.description} ${item.category} ${item.pickup_location} ${item.seller?.full_name ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (filters.sortBy === 'price_asc') {
      result.sort((a, b) => a.price - b.price)
    } else if (filters.sortBy === 'price_desc') {
      result.sort((a, b) => b.price - a.price)
    } else {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }
    return result
  }, [filters, listings])

  const activeFilterCount =
    (filters.category !== 'All' ? 1 : 0) +
    (filters.condition !== 'All' ? 1 : 0) +
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    (!filters.includeSold ? 1 : 0)

  const hasAnyFilterOrSearch =
    activeFilterCount > 0 || filters.query.trim() !== '' || filters.sortBy !== 'newest'

  const availableListings = listings.filter((l) => l.status === 'available')
  const featuredSpotlight = availableListings.slice(0, 4)

  function handleResetAll() {
    setFilters(INITIAL_FILTERS)
    setShowMoreFilters(false)
  }

  return (
    <div id="top" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Minimal, Elegant Hero & Search */}
      <section className="minimal-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <GraffitiWallBackdrop variant="home" />

        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-3 py-1 text-xs font-semibold text-[#1B263B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#778D7A]" />
            <span className="font-price">{availableListings.length}</span> active · RSCOE
          </span>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[#0D1B2A] sm:text-5xl">
            CampusWheels{' '}
            <span className="bg-gradient-to-r from-[#0D1B2A] via-[#415A77] to-[#778D7A] bg-clip-text text-transparent">
              RSCOE
            </span>
          </h1>
          <p className="mt-2.5 text-sm text-[#415A77] sm:text-base">
            Verified student marketplace for bikes, sneakers, textbooks, and dorm gear.
          </p>
        </div>

        {/* Search & Filter Row */}
        <div className="relative z-10 mt-7 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-3.5 left-4 h-4 w-4 text-[#415A77]" />
            <input
              type="search"
              aria-label="Search campus listings"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search Jordans, bikes, textbooks, keyboards..."
              className="input-clean min-h-[44px] w-full rounded-full py-2.5 pr-10 pl-11 text-sm font-medium"
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                className="absolute top-3 right-3.5 cursor-pointer rounded-full p-1 text-[#415A77] hover:bg-[#F4F1DE] hover:text-[#0D1B2A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            aria-expanded={showMoreFilters}
            onClick={() => setShowMoreFilters((v) => !v)}
            className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition ${
              showMoreFilters
                ? 'border-[#0D1B2A] bg-[#0D1B2A] text-[#F4F1DE]'
                : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#0D1B2A] hover:border-[#415A77]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="font-price rounded-full bg-[#415A77] px-2 py-0.5 text-xs font-semibold text-[#F4F1DE]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section
        aria-label="Filter by category"
        className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-wrap lg:overflow-visible"
      >
        <button
          type="button"
          aria-pressed={filters.category === 'All'}
          onClick={() => setFilters((f) => ({ ...f, category: 'All' }))}
          className={`min-h-[38px] shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
            filters.category === 'All'
              ? 'border-[#0D1B2A] bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-[0_6px_16px_-4px_rgba(13,27,42,0.4)]'
              : 'border-[#D4C4A8] bg-[#FFFEF9] text-[#1B263B] hover:border-[#415A77] hover:bg-[#F4F1DE] hover:text-[#0D1B2A]'
          }`}
        >
          All
        </button>

        {CATEGORIES.map((cat) => {
          const active = filters.category === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                setFilters((f) => ({ ...f, category: active ? 'All' : cat.id }))
              }
              className={`min-h-[38px] shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                active ? cat.pillActive : cat.pillIdle
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          )
        })}
      </section>

      {/* Expandable Price, Condition & Sort Panel */}
      {showMoreFilters && (
        <section className="minimal-card mt-3 rounded-2xl p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label
                htmlFor="filter-min-price"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                Min Price
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                value={filters.minPrice}
                onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                placeholder="0"
                className="input-clean font-price min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="filter-max-price"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                Max Price
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                value={filters.maxPrice}
                onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                placeholder="Any"
                className="input-clean font-price min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="filter-condition"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                Condition
              </label>
              <select
                id="filter-condition"
                value={filters.condition}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    condition: e.target.value as FeedFilters['condition'],
                  }))
                }
                className="input-clean min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-medium"
              >
                <option value="All">Any Condition</option>
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                Sort By
              </label>
              <select
                id="filter-sort"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as FeedFilters['sortBy'],
                  }))
                }
                className="input-clean min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-medium"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <label className="flex min-h-[32px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#0D1B2A]">
                <input
                  type="checkbox"
                  checked={filters.includeSold}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, includeSold: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#1B263B]"
                />
                Show Sold
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="min-h-[38px] flex-1 cursor-pointer rounded-xl border border-[#D4C4A8] bg-[#F4F1DE] px-3 py-1.5 text-xs font-semibold text-[#0D1B2A] transition hover:border-[#415A77]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowMoreFilters(false)}
                  className="primary-btn min-h-[38px] flex-1 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F4F1DE] pt-3">
            {PRICE_PRESETS.map((preset) => {
              const isPresetActive =
                filters.minPrice === preset.min && filters.maxPrice === preset.max
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isPresetActive}
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      minPrice: isPresetActive ? '' : preset.min,
                      maxPrice: isPresetActive ? '' : preset.max,
                    }))
                  }
                  className={`font-price cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    isPresetActive
                      ? 'border-[#0D1B2A] bg-[#0D1B2A] text-[#F4F1DE]'
                      : 'border-[#D4C4A8] bg-[#F4F1DE]/70 text-[#1B263B] hover:border-[#0D1B2A]'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Spotlight Strip */}
      {featuredSpotlight.length > 0 && !hasAnyFilterOrSearch && (
        <RevealSection className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0D1B2A]">Spotlight</h2>
          </div>

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 no-scrollbar lg:grid lg:grid-cols-4 lg:overflow-visible">
            {featuredSpotlight.map((item) => {
              const cat = getCategoryMeta(item.category)
              return (
                <Link
                  key={`spot-${item.id}`}
                  to={`/items/${item.id}`}
                  className="minimal-card minimal-card-hover group flex w-72 shrink-0 snap-start items-center gap-3.5 rounded-2xl p-3 lg:w-auto"
                >
                  <div className="h-16 w-18 shrink-0 overflow-hidden rounded-xl border border-[#D4C4A8] bg-[#F4F1DE]">
                    {item.images[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl">
                        {cat.emoji}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-price text-xs font-bold text-[#415A77]">
                      {formatPrice(item.price)}
                    </span>
                    <p className="truncate font-display text-sm font-bold text-[#0D1B2A] group-hover:text-[#415A77]">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] font-medium text-[#778D7A]">
                      {item.pickup_location}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </RevealSection>
      )}

      {/* Main Marketplace Feed */}
      <div id="marketplace-feed" className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-2 scroll-mt-24">
        <div className="flex items-center gap-2.5">
          {hasAnyFilterOrSearch && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-3.5 py-1 text-xs font-semibold text-[#0D1B2A] transition hover:border-[#415A77] hover:bg-[#F4F1DE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Listings
            </button>
          )}
          <h2 className="font-display text-lg font-bold text-[#0D1B2A]">
            {filters.category === 'All' ? 'Listings' : filters.category}
            <span className="font-price ml-2 rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-2.5 py-0.5 text-xs font-semibold text-[#415A77]">
              {filteredListings.length}
            </span>
          </h2>
        </div>

        {hasAnyFilterOrSearch && (
          <button
            type="button"
            onClick={handleResetAll}
            className="cursor-pointer text-xs font-semibold text-[#415A77] hover:text-[#0D1B2A] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-[#D4C4A8] bg-[#FFFEF9]"
            />
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="minimal-card rounded-2xl p-10 text-center">
          <h3 className="font-display text-lg font-bold text-[#0D1B2A]">
            No matching listings
          </h3>
          <p className="mt-1 text-sm text-[#415A77]">
            Try clearing your search or price filters.
          </p>
          <button
            type="button"
            onClick={handleResetAll}
            className="primary-btn mt-5 min-h-[40px] cursor-pointer rounded-full px-5 py-2 text-sm font-semibold"
          >
            Back to All Listings
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredListings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  )
}
