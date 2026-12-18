import type { UserProfile } from '../types/marketplace'

interface AvatarBadgeProps {
  profile?: Pick<UserProfile, 'full_name' | 'avatar_color'> | null
  size?: 'sm' | 'md' | 'lg'
}

export function AvatarBadge({ profile, size = 'md' }: AvatarBadgeProps) {
  const name = profile?.full_name?.trim() || 'Student'
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-12 w-12 text-base'
        : 'h-9 w-9 text-sm'

  return (
    <div
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#0F172A] font-display font-bold text-white`}
      title={name}
      aria-hidden="true"
    >
      {initials || 'S'}
    </div>
  )
}
