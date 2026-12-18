import type { ListingCategory, ListingCondition } from '../types/marketplace'

export interface CategoryMeta {
  id: ListingCategory
  label: string
  emoji: string
  pillIdle: string
  pillActive: string
  badge: string
}

const MINIMAL_IDLE =
  'border-[#D4C4A8] bg-[#FFFEF9] text-[#1B263B] hover:border-[#415A77] hover:bg-[#F4F1DE] hover:text-[#0D1B2A]'
const MINIMAL_ACTIVE =
  'border-[#0D1B2A] bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-[0_6px_16px_-4px_rgba(13,27,42,0.4)]'
const MINIMAL_BADGE =
  'border-[#D4C4A8] bg-[#F4F1DE] text-[#1B263B]'

export const CATEGORIES: CategoryMeta[] = [
  { id: 'Textbooks', label: 'Textbooks', emoji: '📚', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Electronics', label: 'Electronics', emoji: '🎧', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Dorm & Furniture', label: 'Dorm & Furniture', emoji: '🛋️', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Bikes & Wheels', label: 'Bikes & Wheels', emoji: '🚲', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Apparel', label: 'Apparel', emoji: '🧥', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Tickets & Events', label: 'Tickets & Events', emoji: '🎟️', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Study Gear', label: 'Study Gear', emoji: '✏️', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
  { id: 'Other', label: 'Other', emoji: '✨', pillIdle: MINIMAL_IDLE, pillActive: MINIMAL_ACTIVE, badge: MINIMAL_BADGE },
]

export const CONDITIONS: ListingCondition[] = ['Brand New', 'Like New', 'Good', 'Fair']

export const CONDITION_BADGE: Record<ListingCondition, string> = {
  'Brand New': 'border border-[#778D7A]/40 bg-[#778D7A]/15 text-[#0D1B2A]',
  'Like New': 'border border-[#415A77]/35 bg-[#415A77]/12 text-[#1B263B]',
  Good: 'border border-[#D4C4A8] bg-[#F4F1DE] text-[#1B263B]',
  Fair: 'border border-[#D4C4A8] bg-[#D4C4A8]/35 text-[#0D1B2A]',
}

export function getCategoryMeta(category: ListingCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[CATEGORIES.length - 1]
}

export function formatPrice(price: number): string {
  const symbol = (import.meta.env.VITE_CURRENCY_SYMBOL as string | undefined)?.trim() || '₹'
  if (price === 0) return 'FREE'
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price)
  return `${symbol}${formatted}`
}

export function formatTimeAgo(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(isoDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
