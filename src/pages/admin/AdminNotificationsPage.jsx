import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, ExternalLink } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { MemberAvatar } from '@/components/member/MemberAvatar'
import { useAuth } from '@/context/useAuth'

export function AdminNotificationsPage() {
  const navigate = useNavigate()
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAuth()

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleView = (item) => {
    markNotificationRead(item.id)
    if (item.targetPath) {
      navigate(item.targetPath)
    }
  }

  return (
    <AdminLayout
      title="Notification"
      subtitle={
        unreadCount > 0
          ? `คุณมี ${unreadCount} การแจ้งเตือนใหม่ที่ยังไม่ได้อ่าน`
          : 'อ่านการแจ้งเตือนทั้งหมดครบแล้ว'
      }
      headerActions={
        unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="glass-pill rounded-full px-4 py-2 text-xs font-medium text-amber-100 hover:text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-amber-200" />
            <span>Mark all read</span>
          </button>
        )
      }
    >
      <div className="luxury-card overflow-hidden">
        {notifications.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-zinc-500">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-sm text-zinc-400">ยังไม่มีรายการแจ้งเตือน</p>
          </div>
        ) : (
          <div className="divide-y divide-white/8">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`px-5 sm:px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  item.read ? 'hover:bg-white/2' : 'bg-amber-200/3 hover:bg-amber-200/5'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <MemberAvatar
                    src={item.avatar}
                    name={item.actor}
                    size="md"
                    className="border-amber-200/25 mt-0.5"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm leading-relaxed text-zinc-300">
                      <span className="font-semibold text-white">{item.actor}</span>{' '}
                      <span className="text-zinc-400">{item.action}</span>{' '}
                      <span className="text-amber-100 font-medium">
                        {item.targetTitle}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span>{item.timeAgo}</span>
                      {!item.read && (
                        <span className="inline-flex items-center gap-1 text-amber-200 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#FDE68A]" />
                          New
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleView(item)}
                  className="glass-pill shrink-0 self-start sm:self-center rounded-full px-4 py-2 text-xs font-medium text-white hover:text-amber-100 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>View</span>
                  <ExternalLink className="w-3 h-3 text-amber-200/80" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
