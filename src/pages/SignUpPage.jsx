import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff } from 'lucide-react'
import { Footer, NavBar } from '@/components/WebSection'
import { useAuth } from '@/context/useAuth'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SignUpPage() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [registeredUser, setRegisteredUser] = useState(null)

  const handleChange = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'กรุณากรอกชื่อของคุณ'
    } else if (form.name.trim().length < 2) {
      nextErrors.name = 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร'
    }

    if (!form.username.trim()) {
      nextErrors.username = 'กรุณากรอก Username'
    } else if (form.username.trim().length < 3) {
      nextErrors.username = 'Username ต้องมีอย่างน้อย 3 ตัวอักษร'
    } else if (!/^[a-zA-Z0-9._-]+$/.test(form.username.trim())) {
      nextErrors.username = 'Username ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข และ . _ -'
    }

    if (!form.email.trim()) {
      nextErrors.email = 'กรุณากรอกอีเมล'
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    }

    if (!form.password) {
      nextErrors.password = 'กรุณากรอกรหัสผ่าน'
    } else if (form.password.length < 6) {
      nextErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const result = signUp(form)
    if (!result.ok) {
      setErrors({ [result.field]: result.message })
      return
    }

    setRegisteredUser(result.user)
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

        <div className="auth-card-enter relative z-10 w-full max-w-md luxury-card p-8 sm:p-10">
          {registeredUser ? (
            /* Registration Success State */
            <div className="auth-success-pop py-4 text-center space-y-6">
              <div className="mx-auto w-14 h-14 rounded-full bg-amber-200/15 border border-amber-200/40 flex items-center justify-center text-amber-200 shadow-[0_0_28px_rgba(253,230,138,0.28)]">
                <Check className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h1 className="section-heading text-2xl sm:text-3xl text-white">
                  Registration success
                </h1>
                <p className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">
                  ยินดีต้อนรับสู่ My-Dimension บัญชี{' '}
                  <span className="text-amber-200 font-medium">
                    @{registeredUser.username}
                  </span>{' '}
                  พร้อมเข้าสู่ระบบแล้ว
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate('/login', { state: { email: registeredUser.email } })
                  }
                  className="btn-ivory inline-flex items-center justify-center gap-2 rounded-full px-8 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Sign Up Form */
            <div className="space-y-7">
              <div className="intro-item text-center space-y-2" style={{ '--intro-d': '80ms' }}>
                <div className="text-[11px] font-medium tracking-[0.24em] uppercase text-amber-200/85">
                  Join My-Dimension
                </div>
                <h1 className="section-heading text-3xl text-white">Sign up</h1>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="intro-item space-y-1.5" style={{ '--intro-d': '130ms' }}>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Full name"
                    autoComplete="name"
                    className={inputClass(Boolean(errors.name))}
                  />
                  {errors.name && (
                    <p className="text-xs text-rose-300">{errors.name}</p>
                  )}
                </div>

                <div className="intro-item space-y-1.5" style={{ '--intro-d': '180ms' }}>
                  <label
                    htmlFor="signup-username"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Username
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    value={form.username}
                    onChange={handleChange('username')}
                    placeholder="Username"
                    autoComplete="username"
                    className={inputClass(Boolean(errors.username))}
                  />
                  {errors.username && (
                    <p className="text-xs text-rose-300">{errors.username}</p>
                  )}
                </div>

                <div className="intro-item space-y-1.5" style={{ '--intro-d': '230ms' }}>
                  <label
                    htmlFor="signup-email"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="Email"
                    autoComplete="email"
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p className="text-xs text-rose-300">{errors.email}</p>
                  )}
                </div>

                <div className="intro-item space-y-1.5" style={{ '--intro-d': '280ms' }}>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={handleChange('password')}
                      placeholder="Password"
                      autoComplete="new-password"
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

                <div className="intro-item pt-2" style={{ '--intro-d': '330ms' }}>
                  <button
                    type="submit"
                    className="btn-ivory w-full rounded-full py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    Sign up
                  </button>
                </div>
              </form>

              <p className="intro-item text-center text-xs text-zinc-400" style={{ '--intro-d': '390ms' }}>
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-amber-200 hover:text-amber-100 underline underline-offset-4 font-medium transition"
                >
                  Log in
                </Link>
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default SignUpPage
