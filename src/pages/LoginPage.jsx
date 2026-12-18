import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AlertCircle, Check, Eye, EyeOff, X } from 'lucide-react'
import { Footer, NavBar } from '@/components/WebSection'
import { useAuth } from '@/context/useAuth'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logIn } = useAuth()

  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const showObsidianToast = ({ title, description, variant = 'success' }) => {
    toast.custom(
      (id) => (
        <div className="font-sans w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/12 bg-zinc-950/92 backdrop-blur-2xl px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.9)] flex items-center gap-3.5">
          <div
            className={`w-8 h-8 rounded-full shrink-0 border flex items-center justify-center ${
              variant === 'error'
                ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                : 'bg-amber-200/15 border-amber-200/35 text-amber-200 shadow-[0_0_16px_rgba(253,230,138,0.22)]'
            }`}
          >
            {variant === 'error' ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <Check className="w-4 h-4" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="section-heading text-[13px] font-semibold text-white tracking-tight">
              {title}
            </div>
            <p className="text-xs font-light text-zinc-400 leading-snug mt-0.5">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => toast.dismiss(id)}
            aria-label="Close notification"
            className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
      { duration: 3200 },
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setAuthError('')

    const nextErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'กรุณากรอกอีเมล'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    }

    if (!password) {
      nextErrors.password = 'กรุณากรอกรหัสผ่าน'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const result = logIn({ email, password })
    if (!result.ok) {
      setAuthError(result.message)
      setErrors({ [result.field]: result.message })
      showObsidianToast({
        title: 'Log in failed',
        description: result.message,
        variant: 'error',
      })
      return
    }

    showObsidianToast({
      title: `Welcome back, ${result.user.name}!`,
      description: 'You are now signed in to My-Dimension.',
    })
    navigate(location.state?.from || '/')
  }

  const inputClass = (hasError) =>
    `w-full h-11 rounded-xl border bg-white/5 backdrop-blur-xl px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
      hasError
        ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
        : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
    }`

  return (
    <div className="min-h-screen flex flex-col bg-black text-[#F5F5F7]">
      <NavBar />

      <main className="relative flex-1 flex items-center justify-center px-5 pt-28 pb-20 overflow-hidden">
        {/* Subtle Cosmic Ambient Glow */}
        <div className="auth-glow-enter pointer-events-none absolute top-1/3 left-1/2 w-130 h-130 rounded-full bg-amber-200/6 blur-3xl" />

        <div className="auth-card-enter relative z-10 w-full max-w-md luxury-card p-8 sm:p-10 space-y-7">
          <div className="intro-item text-center space-y-2" style={{ '--intro-d': '90ms' }}>
            <div className="text-[11px] font-medium tracking-[0.24em] uppercase text-amber-200/85">
              Welcome Back
            </div>
            <h1 className="section-heading text-3xl text-white">Log in</h1>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="intro-item space-y-1.5" style={{ '--intro-d': '160ms' }}>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-zinc-300"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                  if (authError) setAuthError('')
                }}
                placeholder="Email"
                autoComplete="email"
                className={inputClass(Boolean(errors.email))}
              />
              {errors.email && (
                <p className="text-xs text-rose-300">{errors.email}</p>
              )}
            </div>

            <div className="intro-item space-y-1.5" style={{ '--intro-d': '230ms' }}>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password)
                      setErrors((prev) => ({ ...prev, password: '' }))
                    if (authError) setAuthError('')
                  }}
                  placeholder="Password"
                  autoComplete="current-password"
                  className={`${inputClass(Boolean(errors.password))} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-300">{errors.password}</p>
              )}
            </div>

            <div className="intro-item pt-2" style={{ '--intro-d': '300ms' }}>
              <button
                type="submit"
                className="btn-ivory w-full rounded-full py-2.5 text-sm font-semibold cursor-pointer"
              >
                Log in
              </button>
            </div>
          </form>

          <p className="intro-item text-center text-xs text-zinc-400" style={{ '--intro-d': '360ms' }}>
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="text-amber-200 hover:text-amber-100 underline underline-offset-4 font-medium transition"
            >
              Sign up
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default LoginPage
