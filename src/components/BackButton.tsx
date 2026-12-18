import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface BackButtonProps {
  fallbackTo?: string
  label?: string
}

export function BackButton({ fallbackTo = '/', label = 'Back' }: BackButtonProps) {
  const navigate = useNavigate()

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate(fallbackTo)
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="mb-4 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-4 py-1.5 text-xs font-semibold text-[#0D1B2A] shadow-xs transition hover:border-[#415A77] hover:bg-[#F4F1DE]"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>{label}</span>
    </button>
  )
}
