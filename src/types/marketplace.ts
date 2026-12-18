export type ListingCategory =
  | 'Textbooks'
  | 'Electronics'
  | 'Dorm & Furniture'
  | 'Bikes & Wheels'
  | 'Apparel'
  | 'Tickets & Events'
  | 'Study Gear'
  | 'Other'

export type ListingCondition = 'Brand New' | 'Like New' | 'Good' | 'Fair'

export type ListingStatus = 'available' | 'sold' | 'removed'

export interface UserProfile {
  id: string
  email: string
  full_name: string
  campus_name: string
  dorm_or_major: string
  avatar_color: string
  is_admin: boolean
  is_blocked: boolean
  created_at: string
}

export interface Listing {
  id: string
  seller_id: string
  title: string
  description: string
  price: number
  category: ListingCategory
  condition: ListingCondition
  pickup_location: string
  images: string[]
  status: ListingStatus
  removed_reason?: string | null
  created_at: string
  updated_at: string
  seller?: UserProfile
  report_count?: number
}

export interface ListingInput {
  title: string
  description: string
  price: number
  category: ListingCategory
  condition: ListingCondition
  pickup_location: string
  images: string[]
}

export interface Conversation {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  last_message_text: string
  last_message_at: string
  created_at: string
  listing?: Listing
  buyer?: UserProfile
  seller?: UserProfile
  unread_count?: number
}

export interface ChatMessage {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  is_read: boolean
  created_at: string
}

export interface ListingReport {
  id: string
  listing_id: string
  reporter_id: string
  reason: string
  created_at: string
  reporter?: UserProfile
  listing?: Listing
}

export type SortOption = 'newest' | 'price_asc' | 'price_desc'

export interface FeedFilters {
  query: string
  category: ListingCategory | 'All'
  minPrice: string
  maxPrice: string
  condition: ListingCondition | 'All'
  includeSold: boolean
  sortBy: SortOption
}

export interface CartItem {
  listing: Listing
  quantity: number
  addedAt: string
}
