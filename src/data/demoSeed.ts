import type {
  ChatMessage,
  Conversation,
  Listing,
  ListingReport,
  UserProfile,
} from '../types/marketplace'

function svgCard(bg1: string, bg2: string, emoji: string, label: string, sub: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="680" cy="110" r="130" fill="rgba(255,255,255,0.14)"/>
    <circle cx="110" cy="510" r="160" fill="rgba(255,255,255,0.10)"/>
    <rect x="64" y="64" width="672" height="472" rx="36" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.38)" stroke-width="3"/>
    <text x="400" y="270" text-anchor="middle" font-size="132" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif">${emoji}</text>
    <text x="400" y="385" text-anchor="middle" fill="#FFFFFF" font-size="36" font-weight="800" font-family="Bricolage Grotesque, Segoe UI, sans-serif">${label}</text>
    <text x="400" y="432" text-anchor="middle" fill="rgba(255,255,255,0.92)" font-size="22" font-weight="600" font-family="Manrope, Segoe UI, sans-serif">${sub}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const now = Date.now()
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString()
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString()

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: 'demo-student-1',
    email: 'maya.patel@rscoe.edu.in',
    full_name: 'Maya Patel',
    campus_name: 'RSCOE',
    dorm_or_major: 'TE Computer · RSCOE Hostel',
    avatar_color: '#1B263B',
    is_admin: false,
    is_blocked: false,
    created_at: hoursAgo(240),
  },
  {
    id: 'demo-student-2',
    email: 'arjun.mehta@rscoe.edu.in',
    full_name: 'Arjun Mehta',
    campus_name: 'RSCOE',
    dorm_or_major: 'BE IT · Tathawade Block',
    avatar_color: '#415A77',
    is_admin: false,
    is_blocked: false,
    created_at: hoursAgo(180),
  },
  {
    id: 'demo-admin-1',
    email: 'admin@rscoe.edu.in',
    full_name: 'RSCOE Mod (Elena)',
    campus_name: 'RSCOE',
    dorm_or_major: 'RSCOE Trust & Safety Admin',
    avatar_color: '#0D1B2A',
    is_admin: true,
    is_blocked: false,
    created_at: hoursAgo(720),
  },
  {
    id: 'demo-spammer-1',
    email: 'promo.bot99@rscoe.edu.in',
    full_name: 'FastCash Promo',
    campus_name: 'RSCOE',
    dorm_or_major: 'Unverified Account',
    avatar_color: '#778D7A',
    is_admin: false,
    is_blocked: false,
    created_at: hoursAgo(12),
  },
]

export const DEMO_LISTINGS: Listing[] = [
  {
    id: 'item-9',
    seller_id: 'demo-student-2',
    title: 'Air Jordan 1 Retro High OG Sneakers (UK 9)',
    description:
      'Worn only indoors twice, comes with original box and extra laces. Clean outsole, zero crease. Happy to verify in person at RSCOE Quadrangle!',
    price: 7800,
    category: 'Apparel',
    condition: 'Like New',
    pickup_location: 'RSCOE Quadrangle',
    images: ['/images/jordans.jpg'],
    status: 'available',
    created_at: minsAgo(20),
    updated_at: minsAgo(20),
  },
  {
    id: 'item-1',
    seller_id: 'demo-student-2',
    title: 'Keychron K2 Mechanical Keyboard (RGB + Brown Switches)',
    description:
      'Used for one semester at RSCOE. Cleaned keycaps, includes USB-C braided cable and Mac/Windows extra keycaps.',
    price: 3499,
    category: 'Electronics',
    condition: 'Like New',
    pickup_location: 'RSCOE Main Canteen',
    images: ['/images/keyboard.jpg'],
    status: 'available',
    created_at: minsAgo(35),
    updated_at: minsAgo(35),
  },
  {
    id: 'item-10',
    seller_id: 'demo-student-1',
    title: 'Sony WH-1000XM4 Wireless ANC Headphones',
    description:
      'Matte black finish with carrying case, AUX cable, and airplane adapter. Battery lasts 28+ hours for exam prep.',
    price: 11500,
    category: 'Electronics',
    condition: 'Like New',
    pickup_location: 'RSCOE Central Library',
    images: ['/images/headphones.jpg'],
    status: 'available',
    created_at: minsAgo(48),
    updated_at: minsAgo(48),
  },
  {
    id: 'item-11',
    seller_id: 'demo-student-2',
    title: 'Nike Dunk Low Panda Sneakers (UK 8.5)',
    description:
      'Crisp black & white colorway, lightly worn for college fests. Cleaned and stored in shoe box.',
    price: 5400,
    category: 'Apparel',
    condition: 'Good',
    pickup_location: 'RSCOE Canteen Lawn',
    images: ['/images/dunks.jpg'],
    status: 'available',
    created_at: hoursAgo(1),
    updated_at: hoursAgo(1),
  },
  {
    id: 'item-12',
    seller_id: 'demo-student-1',
    title: 'Apple iPad Air (64GB) + Stylus Pen',
    description:
      'Ideal for engineering lecture notes and PDF annotations at RSCOE. Zero screen scratches, matte paperlike protector applied.',
    price: 26500,
    category: 'Electronics',
    condition: 'Like New',
    pickup_location: 'RSCOE Innovation Lab',
    images: ['/images/ipad.jpg'],
    status: 'available',
    created_at: hoursAgo(2),
    updated_at: hoursAgo(2),
  },
  {
    id: 'item-2',
    seller_id: 'demo-student-1',
    title: 'Introduction to Algorithms (CLRS 4th Edition)',
    description:
      'Hardcover in pristine shape—no highlights or torn pages. Helped me ace DAA at RSCOE.',
    price: 650,
    category: 'Textbooks',
    condition: 'Like New',
    pickup_location: 'RSCOE Central Library',
    images: ['/images/textbook.jpg'],
    status: 'available',
    created_at: hoursAgo(3),
    updated_at: hoursAgo(3),
  },
  {
    id: 'item-3',
    seller_id: 'demo-student-2',
    title: 'Trek FX2 Hybrid Commuter Bike + U-Lock',
    description:
      'Fast 24-speed campus commuter. Fresh brake pads last month, includes Kryptonite U-lock and front LED light.',
    price: 9500,
    category: 'Bikes & Wheels',
    condition: 'Good',
    pickup_location: 'RSCOE Main Gate Parking',
    images: ['/images/bike.jpg'],
    status: 'available',
    created_at: hoursAgo(5),
    updated_at: hoursAgo(5),
  },
  {
    id: 'item-13',
    seller_id: 'demo-student-2',
    title: 'Ergonomic Black Mesh Study Chair with Lumbar Support',
    description:
      'Breathable mesh backrest, adjustable height & armrests. Selling because shifting hostel blocks.',
    price: 3800,
    category: 'Dorm & Furniture',
    condition: 'Like New',
    pickup_location: 'RSCOE Hostel Block',
    images: ['/images/chair.jpg'],
    status: 'available',
    created_at: hoursAgo(6),
    updated_at: hoursAgo(6),
  },
  {
    id: 'item-14',
    seller_id: 'demo-student-1',
    title: 'Minimalist Brushed Aluminum LED Study Lamp',
    description:
      '3 warm/cool brightness modes with touch dimmer and USB power. Great for late-night assignments.',
    price: 799,
    category: 'Study Gear',
    condition: 'Brand New',
    pickup_location: 'RSCOE Hostel Block',
    images: ['/images/lamp.jpg'],
    status: 'available',
    created_at: hoursAgo(7),
    updated_at: hoursAgo(7),
  },
  {
    id: 'item-4',
    seller_id: 'demo-student-2',
    title: 'Retro Mini Fridge 3.2 cu ft (Mint Green)',
    description:
      'Quiet compressor, freezer shelf works great for hostel snacks. Fits cleanly in RSCOE Hostel rooms.',
    price: 4200,
    category: 'Dorm & Furniture',
    condition: 'Good',
    pickup_location: 'RSCOE Hostel Block',
    images: ['/images/fridge.jpg'],
    status: 'available',
    created_at: hoursAgo(9),
    updated_at: hoursAgo(9),
  },
  {
    id: 'item-5',
    seller_id: 'demo-student-1',
    title: '2x RSCOE Cultural Fest VIP Wristbands',
    description:
      'Got two extra VIP passes because my roommates are traveling. Can transfer officially at the RSCOE Auditorium desk.',
    price: 1200,
    category: 'Tickets & Events',
    condition: 'Brand New',
    pickup_location: 'RSCOE Auditorium Desk',
    images: ['/images/wristbands.jpg'],
    status: 'available',
    created_at: hoursAgo(14),
    updated_at: hoursAgo(14),
  },
  {
    id: 'item-7',
    seller_id: 'demo-student-1',
    title: 'Scientific Graphing Calculator (Blue & Charcoal)',
    description:
      'Crisp display, holds charge for weeks. Great for Engineering Maths & Electronics labs at RSCOE.',
    price: 2800,
    category: 'Study Gear',
    condition: 'Good',
    pickup_location: 'RSCOE Innovation Lab',
    images: ['/images/calculator.jpg'],
    status: 'available',
    created_at: hoursAgo(20),
    updated_at: hoursAgo(20),
  },
  {
    id: 'item-15',
    seller_id: 'demo-student-2',
    title: 'Operating System Concepts + Engineering Maths Bundle',
    description:
      'Clean semester textbook set for SE/TE Computer & IT students. Zero torn pages.',
    price: 480,
    category: 'Textbooks',
    condition: 'Good',
    pickup_location: 'RSCOE Central Library',
    images: ['/images/textbook.jpg'],
    status: 'available',
    created_at: hoursAgo(24),
    updated_at: hoursAgo(24),
  },
  {
    id: 'item-6',
    seller_id: 'demo-student-2',
    title: 'Vintage Varsity Oversized Hoodie (Size M)',
    description:
      'Heavyweight fleece, super cozy for early 8am lectures at RSCOE. Worn twice, zero pilling.',
    price: 899,
    category: 'Apparel',
    condition: 'Like New',
    pickup_location: 'RSCOE Canteen Lawn',
    images: ['/images/hoodie.jpg'],
    status: 'sold',
    created_at: hoursAgo(28),
    updated_at: hoursAgo(3),
  },
  {
    id: 'item-8',
    seller_id: 'demo-spammer-1',
    title: 'FREE CRYPTO AIRDROP!! CLICK LINK TO CLAIM ₹50,000 FAST',
    description:
      'Guaranteed returns for students! DM me on external telegram @fastcash999 immediately before offer expires!!!',
    price: 1,
    category: 'Other',
    condition: 'Brand New',
    pickup_location: 'Telegram link',
    images: [svgCard('#0D1B2A', '#415A77', '🚨', 'Suspicious Promo', 'Flagged by RSCOE students')],
    status: 'available',
    created_at: hoursAgo(1),
    updated_at: hoursAgo(1),
  },
]

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    listing_id: 'item-1',
    buyer_id: 'demo-student-1',
    seller_id: 'demo-student-2',
    last_message_text: 'Yes! Still available. Can meet at RSCOE Main Canteen at 4pm?',
    last_message_at: minsAgo(12),
    created_at: minsAgo(25),
  },
]

export const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    conversation_id: 'conv-1',
    sender_id: 'demo-student-1',
    body: 'Hey Arjun! Is the Keychron K2 still available? Would love to test the switches.',
    is_read: true,
    created_at: minsAgo(24),
  },
  {
    id: 'msg-2',
    conversation_id: 'conv-1',
    sender_id: 'demo-student-2',
    body: 'Yes! Still available. Can meet at RSCOE Main Canteen at 4pm?',
    is_read: false,
    created_at: minsAgo(12),
  },
]

export const DEMO_WISHLIST_IDS: Record<string, string[]> = {
  'demo-student-1': ['item-1', 'item-3', 'item-9'],
  'demo-student-2': ['item-2', 'item-10'],
}

export const DEMO_REPORTS: ListingReport[] = [
  {
    id: 'rep-1',
    listing_id: 'item-8',
    reporter_id: 'demo-student-1',
    reason: 'Off-campus crypto spam / phishing link',
    created_at: minsAgo(40),
  },
]
