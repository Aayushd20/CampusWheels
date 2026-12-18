import { X } from 'lucide-react'
import { useMarketplace } from '../context/MarketplaceContext'

export function ToastStack() {
  const { toasts, dismissToast } = useMarketplace()
  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-18 z-50 flex max-w-sm flex-col gap-2 lg:bottom-4"
    >
      {toasts.map((toast) => {
        const toneClass =
          toast.tone === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : toast.tone === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-[#E2E8F0] bg-white text-[#0F172A]'

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-center justify-between gap-3 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-md ${toneClass}`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
