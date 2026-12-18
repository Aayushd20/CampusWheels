/**
 * Minimalist vector Jordan sneaker accent that rotates subtly on scroll.
 * Styled cleanly in the 6-shade editorial palette with generous negative space.
 */
export function GraffitiWallBackdrop({ variant = 'home' }: { variant?: 'home' | 'auth' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1600 600"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full select-none opacity-80"
    >
      <defs>
        <linearGradient id={`jordanAccent-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0D1B2A" />
          <stop offset="55%" stopColor="#415A77" />
          <stop offset="100%" stopColor="#778D7A" />
        </linearGradient>
      </defs>

      {/* Single subtle Jordan High-Top silhouette — rotates smoothly on scroll */}
      <g
        transform={
          variant === 'auth'
            ? 'translate(540, 345) rotate(-10) scale(1.12)'
            : 'translate(1220, 120) rotate(-10) scale(1.32)'
        }
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="scroll-spin-jordan">
          <path
            d="M 18 158 L 222 158 Q 236 158 236 144 L 234 134 L 14 134 Q 8 148 18 158 Z"
            fill="#F4F1DE"
            fillOpacity="0.85"
            stroke="#0D1B2A"
            strokeOpacity="0.22"
            strokeWidth="2.8"
          />
          <path
            d="M 24 134 L 22 44 Q 24 28 42 26 L 88 20 Q 102 22 108 42 L 122 80 L 178 96 Q 222 104 232 134 Z"
            fill="#FFFFFF"
            fillOpacity="0.72"
            stroke="#0D1B2A"
            strokeOpacity="0.22"
            strokeWidth="3"
          />
          <path
            d="M 24 62 L 96 52 M 23 92 L 66 86 L 78 134"
            stroke="#415A77"
            strokeOpacity="0.32"
            strokeWidth="2.4"
          />
          <path
            d="M 78 108 Q 112 122 178 94 Q 128 108 86 92 Z"
            fill={`url(#jordanAccent-${variant})`}
            fillOpacity="0.24"
            stroke="#1B263B"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <path
            d="M 104 46 L 124 42 M 110 60 L 132 56 M 118 74 L 140 70"
            stroke="#0D1B2A"
            strokeOpacity="0.26"
            strokeWidth="2.4"
          />
          <circle cx="58" cy="40" r="8" stroke="#778D7A" strokeOpacity="0.45" strokeWidth="2" />
        </g>
      </g>
    </svg>
  )
}
