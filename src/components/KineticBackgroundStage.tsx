import { useScrollKinetic } from './ScrollEffects'

interface FloatingItemSpec {
  id: string
  src: string
  alt: string
  posClass: string
  sizeClass: string
  spinSpeed: number
  baseDeg: number
  driftSpeed: number
  tiltFactor: number
}

const FLOATING_ITEMS: FloatingItemSpec[] = [
  {
    id: 'bg-jordans',
    src: '/images/jordans.jpg',
    alt: '',
    posClass: 'top-24 -left-8 sm:left-3',
    sizeClass: 'h-28 w-28 sm:h-36 sm:w-36',
    spinSpeed: 0.34,
    baseDeg: -14,
    driftSpeed: -0.06,
    tiltFactor: 0.35,
  },
  {
    id: 'bg-bike',
    src: '/images/bike.jpg',
    alt: '',
    posClass: 'top-44 -right-10 sm:right-4',
    sizeClass: 'h-32 w-32 sm:h-40 sm:w-40',
    spinSpeed: -0.28,
    baseDeg: 16,
    driftSpeed: 0.08,
    tiltFactor: -0.3,
  },
  {
    id: 'bg-keyboard',
    src: '/images/keyboard.jpg',
    alt: '',
    posClass: 'top-[46%] -left-10 sm:left-4',
    sizeClass: 'h-24 w-28 sm:h-32 sm:w-36',
    spinSpeed: 0.42,
    baseDeg: 10,
    driftSpeed: 0.05,
    tiltFactor: 0.4,
  },
  {
    id: 'bg-hoodie',
    src: '/images/hoodie.jpg',
    alt: '',
    posClass: 'top-[62%] -right-8 sm:right-5',
    sizeClass: 'h-28 w-28 sm:h-36 sm:w-36',
    spinSpeed: -0.38,
    baseDeg: -18,
    driftSpeed: -0.07,
    tiltFactor: -0.35,
  },
  {
    id: 'bg-calculator',
    src: '/images/calculator.jpg',
    alt: '',
    posClass: 'bottom-16 left-4 sm:left-10',
    sizeClass: 'h-24 w-24 sm:h-28 sm:w-28',
    spinSpeed: 0.5,
    baseDeg: 22,
    driftSpeed: -0.04,
    tiltFactor: 0.45,
  },
  {
    id: 'bg-textbook',
    src: '/images/textbook.jpg',
    alt: '',
    posClass: 'bottom-20 right-4 sm:right-12',
    sizeClass: 'h-24 w-28 sm:h-32 sm:w-32',
    spinSpeed: -0.44,
    baseDeg: -12,
    driftSpeed: 0.05,
    tiltFactor: -0.4,
  },
]

/**
 * Full-viewport kinetic background stage whose realistic item cards & multi-shade blue wheels
 * rotate, counter-spin, and tilt in 3D as the user scrolls.
 */
export function KineticBackgroundStage() {
  const { scrollY, velocity } = useScrollKinetic()
  const clampedVel = Math.max(-28, Math.min(28, velocity))

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Giant spinning blue kinetic bicycle/graffiti wheels in far corners */}
      <svg
        viewBox="0 0 300 300"
        className="absolute -top-24 -right-24 h-80 w-80 opacity-25 sm:h-[440px] sm:w-[440px]"
        style={{
          transform: `translate3d(0, ${(scrollY * 0.04).toFixed(1)}px, 0) rotate(${(
            scrollY * 0.22
          ).toFixed(2)}deg)`,
        }}
      >
        <circle
          cx="150"
          cy="150"
          r="136"
          fill="none"
          stroke="#2563EB"
          strokeWidth="6"
          strokeDasharray="24 14"
        />
        <circle cx="150" cy="150" r="100" fill="none" stroke="#0EA5E9" strokeWidth="4" />
        <circle cx="150" cy="150" r="22" fill="#1E3A8A" fillOpacity="0.25" stroke="#1E3A8A" strokeWidth="4" />
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <line
            key={deg}
            x1="150"
            y1="52"
            x2="150"
            y2="248"
            stroke="#60A5FA"
            strokeWidth="2.5"
            transform={`rotate(${deg} 150 150)`}
          />
        ))}
      </svg>

      <svg
        viewBox="0 0 300 300"
        className="absolute -bottom-28 -left-24 h-72 w-72 opacity-20 sm:h-[400px] sm:w-[400px]"
        style={{
          transform: `translate3d(0, ${(-scrollY * 0.03).toFixed(1)}px, 0) rotate(${(
            -scrollY * 0.26
          ).toFixed(2)}deg)`,
        }}
      >
        <circle
          cx="150"
          cy="150"
          r="132"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="6"
          strokeDasharray="18 12"
        />
        <circle cx="150" cy="150" r="92" fill="none" stroke="#1E3A8A" strokeWidth="4" />
        {[0, 45, 90, 135].map((deg) => (
          <line
            key={deg}
            x1="60"
            y1="150"
            x2="240"
            y2="150"
            stroke="#2563EB"
            strokeWidth="3"
            transform={`rotate(${deg} 150 150)`}
          />
        ))}
      </svg>

      {/* Orbiting & 3D-rotating realistic product cutouts */}
      {FLOATING_ITEMS.map((item) => {
        const deg = item.baseDeg + scrollY * item.spinSpeed
        const driftY = ((scrollY * item.driftSpeed) % 140)
        const tiltX = clampedVel * item.tiltFactor
        const tiltY = Math.sin((scrollY + item.baseDeg * 10) * 0.008) * 18

        return (
          <div
            key={item.id}
            className={`absolute ${item.posClass} ${item.sizeClass} rounded-2xl border-2 border-[#93C5FD]/60 bg-white/85 p-1.5 opacity-30 shadow-[0_14px_34px_-10px_rgba(37,99,235,0.28)] backdrop-blur-xs will-change-transform sm:opacity-40`}
            style={{
              transform: `perspective(800px) translate3d(0, ${driftY.toFixed(
                1
              )}px, 0) rotate(${deg.toFixed(2)}deg) rotateX(${tiltX.toFixed(
                1
              )}deg) rotateY(${tiltY.toFixed(1)}deg)`,
            }}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
        )
      })}
    </div>
  )
}
