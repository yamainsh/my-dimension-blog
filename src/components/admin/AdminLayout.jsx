import { useState } from 'react'
import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ExternalLink,
  FileText,
  FolderKanban,
  KeyRound,
  Layers,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react'
import { MemberAvatar } from '@/components/member/MemberAvatar'
import { useAuth } from '@/context/useAuth'
import { showObsidianToast } from '@/lib/obsidianToast'

const ADMIN_NAV_ITEMS = [
  { to: '/admin/articles', label: 'Article management', icon: FileText },
  { to: '/admin/categories', label: 'Category management', icon: FolderKanban },
  { to: '/admin/media', label: 'Media & 3D Lab', icon: Layers },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/notifications', label: 'Notification', icon: Bell },
  { to: '/admin/reset-password', label: 'Reset password', icon: KeyRound },
]

export function AdminLayout({ title, subtitle, headerActions, children }) {
  const { currentUser, notifications, logOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleLogOut = () => {
    logOut()
    showObsidianToast({
      title: 'Signed out',
      description: 'You have been logged out of Admin Panel.',
      variant: 'info',
    })
    navigate('/')
  }

  const renderSidebarLinks = (onNavigate) => (
    <nav aria-label="Admin navigation" className="flex-1 px-3 py-4 space-y-1">
      {ADMIN_NAV_ITEMS.map(({ to, label, icon }) => {
        const IconComponent = icon
        const isNotif = to === '/admin/notifications'
        return (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-amber-200/12 text-amber-100 border border-amber-200/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/6 border border-transparent'
              }`
            }
          >
            <span className="flex items-center gap-3 min-w-0">
              <IconComponent className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            {isNotif && unreadCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-amber-200 text-black text-[10px] font-bold flex items-center justify-center shrink-0">
                {unreadCount}
              </span>
            )}
          </NavLink>
        )
      })}
    </nav>
  )

  const renderSidebarFooter = (onNavigate) => (
    <div className="p-3 border-t border-white/10 space-y-1">
      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/6 transition"
      >
        <ExternalLink className="w-4 h-4 shrink-0 text-amber-200/80" />
        <span>My-Dimension website</span>
      </Link>
      <button
        type="button"
        onClick={handleLogOut}
        className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-400 hover:text-rose-200 hover:bg-rose-500/10 transition cursor-pointer text-left"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span>Log out</span>
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-black text-[#F5F5F7] flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-white/10 bg-zinc-950/85 backdrop-blur-2xl sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="px-6 py-6 border-b border-white/10 space-y-1">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_12px_#FDE68A]" />
            <span className="section-heading text-lg font-semibold text-white tracking-tight">
              My-Dimension
            </span>
          </Link>
          <div className="text-[11px] font-medium tracking-[0.22em] uppercase text-amber-200/80 pl-5">
            Admin panel
          </div>
        </div>

        {/* User Mini Card */}
        <div className="px-5 py-3.5 border-b border-white/8 flex items-center gap-3">
          <MemberAvatar
            src={currentUser.avatar}
            name={currentUser.name}
            size="sm"
            className="border-amber-200/30"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-zinc-500 truncate">
              @{currentUser.username}
            </div>
          </div>
        </div>

        {renderSidebarLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-zinc-950 border-r border-white/12 flex flex-col shadow-2xl">
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#FDE68A]" />
                  <span className="section-heading text-base font-semibold text-white">
                    My-Dimension
                  </span>
                </div>
                <div className="text-[10px] tracking-[0.22em] uppercase text-amber-200/80 pl-4 mt-0.5">
                  Admin panel
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close admin sidebar"
                className="w-8 h-8 rounded-full glass-pill flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {renderSidebarLinks(() => setMobileSidebarOpen(false))}
            {renderSidebarFooter(() => setMobileSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative overflow-x-clip">
        {/* Subtle Cosmic Ambient Glow */}
        <div className="pointer-events-none fixed top-0 right-1/4 w-130 h-130 rounded-full bg-amber-200/4 blur-3xl z-0" />

        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-black/80 backdrop-blur-2xl px-5 sm:px-8 lg:px-10 py-5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open admin sidebar"
                className="lg:hidden glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-200 hover:text-white shrink-0 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <h1 className="section-heading text-xl sm:text-2xl text-white font-semibold truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm font-light text-zinc-400 mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {headerActions && (
              <div className="flex items-center gap-2.5 flex-wrap">{headerActions}</div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="relative z-10 flex-1 px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
          <div className="max-w-5xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
