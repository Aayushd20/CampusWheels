const DEFAULT_ALLOWED_PATTERNS = [
  '.edu',
  '.ac.in',
  '.edu.in',
  'rscoe.edu.in',
  'jspmrscoe.edu.in',
  '.edu.au',
  '.ac.uk',
]

export function getAllowedDomainPatterns(): string[] {
  const raw = import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS as string | undefined
  if (!raw || !raw.trim()) {
    return DEFAULT_ALLOWED_PATTERNS
  }
  const parsed = raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  return parsed.length > 0 ? parsed : DEFAULT_ALLOWED_PATTERNS
}

export function isValidCollegeEmail(email: string): {
  valid: boolean
  domain: string
  reason?: string
} {
  const trimmed = email.trim().toLowerCase()
  const atIndex = trimmed.lastIndexOf('@')
  if (!trimmed || atIndex <= 0 || atIndex === trimmed.length - 1) {
    return { valid: false, domain: '', reason: 'Enter a valid email address.' }
  }

  const localPart = trimmed.slice(0, atIndex)
  const domain = trimmed.slice(atIndex + 1)

  if (!localPart || !domain.includes('.') || /\s/.test(trimmed)) {
    return { valid: false, domain, reason: 'Enter a valid college email address.' }
  }

  const patterns = getAllowedDomainPatterns()
  const matches = patterns.some((pattern) => {
    const clean = pattern.toLowerCase()
    if (clean.startsWith('.')) {
      return domain.endsWith(clean) && domain.length > clean.length
    }
    return domain === clean || domain.endsWith(`.${clean}`)
  })

  if (!matches) {
    return {
      valid: false,
      domain,
      reason: `Only RSCOE or verified college emails (${patterns.join(', ')}) are allowed to join.`,
    }
  }

  return { valid: true, domain }
}

export function inferCampusFromEmail(email: string): string {
  const domain = email.trim().toLowerCase().split('@')[1] ?? ''
  if (!domain) return 'RSCOE'
  if (domain.includes('rscoe')) return 'RSCOE'
  const root = domain.split('.')[0] ?? domain
  return root.toUpperCase()
}
