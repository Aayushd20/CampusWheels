import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Thin top scroll-progress indicator for long-scroll pages.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function update() {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      if (scrollable <= 0) {
        setProgress(0)
        return
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  if (progress <= 0.5) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#0D1B2A] via-[#415A77] to-[#778D7A] transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

/**
 * Smooth IntersectionObserver reveal wrapper that respects prefers-reduced-motion.
 */
export function RevealSection({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out motion-reduce:transition-none ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}

/**
 * Smoothly interpolated scroll position & velocity for GPU-accelerated rotating backdrops.
 */
export function useScrollKinetic(): { scrollY: number; velocity: number } {
  const [state, setState] = useState({ scrollY: 0, velocity: 0 })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    let targetY = window.scrollY
    let currentY = targetY
    let lastY = targetY
    let rafId = 0

    const onScroll = () => {
      targetY = window.scrollY
    }

    const tick = () => {
      currentY += (targetY - currentY) * 0.16
      const vel = targetY - lastY
      lastY += (targetY - lastY) * 0.2

      document.documentElement.style.setProperty('--scroll-y', currentY.toFixed(2))
      document.documentElement.style.setProperty('--scroll-vel', vel.toFixed(2))

      if (Math.abs(targetY - currentY) > 0.1 || Math.abs(vel) > 0.1) {
        setState({ scrollY: currentY, velocity: vel })
      }
      rafId = window.requestAnimationFrame(tick)
    }

    document.documentElement.style.setProperty('--scroll-y', String(window.scrollY))
    window.addEventListener('scroll', onScroll, { passive: true })
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return state
}
