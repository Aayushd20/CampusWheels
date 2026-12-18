import { CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { GraffitiWallBackdrop } from '../components/CampusGraffitiArt'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import { getAllowedDomainPatterns, isValidCollegeEmail } from '../utils/emailValidation'

export function AuthPage() {
  const { isLiveSupabase, demoProfiles, switchDemoUser, refreshAll, notify } = useMarketplace()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [dormOrMajor, setDormOrMajor] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null)

  const allowedPatterns = getAllowedDomainPatterns()
  const emailCheck = email.trim() ? isValidCollegeEmail(email) : null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setConfirmationMsg(null)

    const validation = isValidCollegeEmail(email)
    if (!validation.valid) {
      setError(validation.reason ?? 'Please use a valid college email.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signup') {
        const result = await marketplaceService.signUpWithCollegeEmail({
          email,
          password,
          fullName,
          dormOrMajor,
        })
        if (result.needsEmailConfirmation) {
          setConfirmationMsg('Verification link sent. Confirm your email, then sign in.')
        } else {
          await refreshAll()
          notify('Welcome to CampusWheels!', 'success')
          navigate('/')
        }
      } else {
        await marketplaceService.signIn(email, password)
        await refreshAll()
        notify('Signed in successfully!', 'success')
        navigate('/')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BackButton />

      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left animated showcase card */}
        <div className="minimal-card animate-fade-up relative overflow-hidden rounded-3xl p-7 sm:p-10 lg:col-span-7">
          <GraffitiWallBackdrop variant="auth" />

          <div className="relative z-10">
            <span className="animate-pulse-soft inline-flex items-center gap-2 rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-3.5 py-1 text-xs font-semibold text-[#0D1B2A]">
              <span className="h-2 w-2 rounded-full bg-[#778D7A]" />
              RSCOE Student Marketplace
            </span>

            <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-[#0D1B2A] sm:text-5xl">
              Buy & sell at{' '}
              <span className="bg-gradient-to-r from-[#0D1B2A] via-[#415A77] to-[#778D7A] bg-clip-text text-transparent">
                RSCOE.
              </span>
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#415A77] sm:text-base">
              Verified college emails only. Discover sneakers, bikes, electronics, and books across campus.
            </p>

            {/* Floating animated campus item previews */}
            <div className="mt-7 grid grid-cols-3 gap-3">
              <div className="animate-float-slow rounded-2xl border border-[#D4C4A8] bg-[#FFFEF9]/95 p-2.5 shadow-sm">
                <img
                  src="/images/jordans.jpg"
                  alt="Air Jordan 1"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
                <p className="mt-2 truncate font-display text-xs font-bold text-[#0D1B2A]">
                  Air Jordan 1
                </p>
                <p className="font-price text-[11px] font-semibold text-[#415A77]">₹7,800</p>
              </div>

              <div className="animate-float-reverse rounded-2xl border border-[#D4C4A8] bg-[#FFFEF9]/95 p-2.5 shadow-sm">
                <img
                  src="/images/keyboard.jpg"
                  alt="Keychron K2"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
                <p className="mt-2 truncate font-display text-xs font-bold text-[#0D1B2A]">
                  Keychron K2
                </p>
                <p className="font-price text-[11px] font-semibold text-[#415A77]">₹3,499</p>
              </div>

              <div className="animate-float-slow rounded-2xl border border-[#D4C4A8] bg-[#FFFEF9]/95 p-2.5 shadow-sm">
                <img
                  src="/images/bike.jpg"
                  alt="Trek FX2 Bike"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
                <p className="mt-2 truncate font-display text-xs font-bold text-[#0D1B2A]">
                  Trek FX2 Bike
                </p>
                <p className="font-price text-[11px] font-semibold text-[#415A77]">₹9,500</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#1B263B]">
              {[
                `Verified domains (${allowedPatterns.slice(0, 3).join(', ')})`,
                'Real-time chat & cart',
                'Safe RSCOE campus pickup',
              ].map((line) => (
                <div key={line} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#778D7A]" />
                  <span>{line}</span>
                </div>
              ))}
            </div>

            {!isLiveSupabase && demoProfiles.length > 0 && (
              <div className="mt-6 border-t border-[#D4C4A8]/70 pt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#415A77]">
                  Quick Demo Sign-In
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {demoProfiles
                    .filter((p) => !p.is_blocked)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          void switchDemoUser(p.id).then(() => navigate('/'))
                        }}
                        className="min-h-[36px] cursor-pointer rounded-full border border-[#D4C4A8] bg-[#FFFEF9] px-3.5 py-1 text-xs font-semibold text-[#0D1B2A] transition hover:-translate-y-0.5 hover:border-[#415A77] hover:bg-[#F4F1DE]"
                      >
                        {p.full_name} {p.is_admin ? '(Admin)' : ''}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right animated Auth Form Card */}
        <div className="minimal-card animate-fade-up-delay rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <div className="flex rounded-full border border-[#D4C4A8] bg-[#F4F1DE] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signup')
                setError(null)
              }}
              className={`min-h-[40px] flex-1 cursor-pointer rounded-full py-2 text-sm font-semibold transition-all duration-200 ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                  : 'text-[#1B263B] hover:text-[#0D1B2A]'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError(null)
              }}
              className={`min-h-[40px] flex-1 cursor-pointer rounded-full py-2 text-sm font-semibold transition-all duration-200 ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-sm'
                  : 'text-[#1B263B] hover:text-[#0D1B2A]'
              }`}
            >
              Log In
            </button>
          </div>

          <form key={mode} onSubmit={handleSubmit} className="animate-fade-up mt-6 space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="mb-1.5 block text-xs font-semibold text-[#415A77]"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#778D7A]" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Maya Patel"
                      className="input-clean min-h-[44px] w-full rounded-xl py-2.5 pr-4 pl-10 text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-dorm"
                    className="mb-1.5 block text-xs font-semibold text-[#415A77]"
                  >
                    Branch / Hostel (optional)
                  </label>
                  <input
                    id="auth-dorm"
                    type="text"
                    value={dormOrMajor}
                    onChange={(e) => setDormOrMajor(e.target.value)}
                    placeholder="TE Computer · RSCOE Hostel"
                    className="input-clean min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-medium"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                College Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#778D7A]" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@rscoe.edu.in"
                  className="input-clean min-h-[44px] w-full rounded-xl py-2.5 pr-4 pl-10 text-sm font-medium"
                />
              </div>
              {emailCheck && (
                <p
                  className={`mt-1.5 flex items-center gap-1 text-xs font-semibold ${
                    emailCheck.valid ? 'text-[#445947]' : 'text-rose-700'
                  }`}
                >
                  {emailCheck.valid && <ShieldCheck className="h-3.5 w-3.5" />}
                  {emailCheck.valid ? `Verified: @${emailCheck.domain}` : emailCheck.reason}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold text-[#415A77]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#778D7A]" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-clean min-h-[44px] w-full rounded-xl py-2.5 pr-11 pl-10 text-sm font-medium"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-2.5 right-2.5 cursor-pointer rounded-lg p-1.5 text-[#415A77] hover:bg-[#F4F1DE] hover:text-[#0D1B2A]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                {error}
              </div>
            )}

            {confirmationMsg && (
              <div
                role="status"
                className="rounded-xl border border-[#778D7A]/40 bg-[#778D7A]/15 px-4 py-3 text-xs font-semibold text-[#0D1B2A]"
              >
                {confirmationMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="primary-btn min-h-[44px] w-full cursor-pointer rounded-full py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'signup' ? 'Continue' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
