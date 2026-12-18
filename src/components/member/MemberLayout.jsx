import { NavLink, Navigate, useLocation } from 'react-router-dom'
import { KeyRound, User } from 'lucide-react'
import { Footer, NavBar } from '@/components/WebSection'
import { useAuth } from '@/context/useAuth'
import { MemberAvatar } from './MemberAvatar'

const SIDEBAR_ITEMS = [
  {
    to: '/member/profile',
    label: 'Profile',
    icon: User,
  },
  {
    to: '/member/reset-password',
    label: 'Reset password',
    icon: KeyRound,
  },
]

export function MemberLayout({ title, subtitle, children }) {
  const { currentUser } = useAuth()
  const location = useLocation()

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return (
    <div className="min-h-screen flex flex-col bg-black text-[#F5F5F7]">
      <NavBar />

      <main className="relative flex-1 pt-28 pb-24 px-5 sm:px-6 overflow-x-clip">
        {/* Subtle Cosmic Ambient Glow */}
        <div className="auth-glow-enter pointer-events-none absolute top-24 left-1/2 w-140 h-140 rounded-full bg-amber-200/5 blur-3xl" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          {/* Top Member Identity Header */}
          <div
            className="intro-item flex flex-wrap items-center gap-3.5 sm:gap-4 pb-6 border-b border-white/10"
            style={{ '--intro-d': '60ms' }}
          >
            <MemberAvatar
              src={currentUser.avatar}
              name={currentUser.name}
              size="lg"
              className="border-amber-200/30 shadow-[0_0_24px_rgba(253,230,138,0.14)]"
            />
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
              <span className="section-heading text-lg sm:text-xl text-zinc-400 font-medium truncate">
                {currentUser.name}
              </span>
              <span className="text-white/20 select-none" aria-hidden="true">
                |
              </span>
              <h1 className="section-heading text-lg sm:text-xl text-white font-semibold">
                {title}
              </h1>
            </div>
            {subtitle && (
              <p className="w-full text-xs sm:text-sm font-light text-zinc-400">
                {subtitle}
              </p>
            )}
          </div>

          {/* Mobile Horizontal Sidebar Tabs */}
          <nav
            aria-label="Member navigation"
            className="md:hidden flex items-center gap-2 p-1.5 rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-xl"
          >
            {SIDEBAR_ITEMS.map(({ to, label, icon }) => {
              const IconComponent = icon
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? 'bg-amber-200/15 text-amber-100 border border-amber-200/30 shadow-[0_0_16px_rgba(253,230,138,0.12)]'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`
                  }
                >
                  <IconComponent className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Main Grid: Desktop Sidebar + Content Card */}
          <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
            {/* Desktop Left Sidebar */}
            <aside className="hidden md:block sticky top-28">
              <nav
                aria-label="Member settings sidebar"
                className="luxury-card p-3 space-y-1.5"
              >
                <div className="px-3 pt-1 pb-2 text-[10px] font-medium tracking-[0.22em] uppercase text-zinc-500">
                  Account
                </div>
                {SIDEBAR_ITEMS.map(({ to, label, icon }) => {
                  const IconComponent = icon
                  return (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? 'bg-amber-200/12 text-amber-100 border border-amber-200/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                            : 'text-zinc-400 hover:text-white hover:bg-white/6 border border-transparent'
                        }`
                      }
                    >
                      <IconComponent className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </NavLink>
                  )
                })}
              </nav>
            </aside>

            {/* Page Content */}
            <section className="auth-card-enter luxury-card p-6 sm:p-8 lg:p-10">
              {children}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
