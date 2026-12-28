import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { useAuth } from '@/context/useAuth'
import { showObsidianToast } from '@/lib/obsidianToast'

export function AdminResetPasswordPage() {
  const { resetPassword } = useAuth()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  const handleOpenConfirm = (event) => {
    event?.preventDefault()
    const nextErrors = {}

    if (!currentPassword) {
      nextErrors.currentPassword = 'กรุณากรอกรหัสผ่านปัจจุบัน'
    }
    if (!newPassword) {
      nextErrors.newPassword = 'กรุณากรอกรหัสผ่านใหม่'
    } else if (newPassword.length < 6) {
      nextErrors.newPassword = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร'
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'กรุณายืนยันรหัสผ่านใหม่'
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setConfirmDialogOpen(true)
  }

  const handleConfirmReset = () => {
    const result = resetPassword({ currentPassword, newPassword })
    setConfirmDialogOpen(false)

    if (!result.ok) {
      setErrors({ [result.field]: result.message })
      showObsidianToast({
        title: 'Reset password failed',
        description: result.message,
        variant: 'error',
      })
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setErrors({})
    showObsidianToast({
      title: 'Password updated',
      description: 'Your password has been successfully reset.',
    })
  }

  const inputClass = (hasError) =>
    `w-full h-11 rounded-xl border bg-white/5 backdrop-blur-xl px-4 pr-11 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
      hasError
        ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
        : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
    }`

  return (
    <AdminLayout
      title="Reset password"
      subtitle="เปลี่ยนรหัสผ่านสำหรับบัญชีผู้ดูแลระบบ"
      headerActions={
        <button
          type="button"
          onClick={handleOpenConfirm}
          className="btn-ivory rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
        >
          Reset password
        </button>
      }
    >
      <form
        onSubmit={handleOpenConfirm}
        noValidate
        className="luxury-card p-6 sm:p-8 lg:p-10 space-y-5 max-w-xl"
      >
        {/* Current Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-current-password"
            className="block text-xs font-medium text-zinc-300"
          >
            Current password
          </label>
          <div className="relative">
            <input
              id="admin-current-password"
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value)
                if (errors.currentPassword) {
                  setErrors((prev) => ({ ...prev, currentPassword: '' }))
                }
              }}
              placeholder="Current password"
              autoComplete="current-password"
              className={inputClass(Boolean(errors.currentPassword))}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.currentPassword && (
            <p className="text-xs text-rose-300/95">{errors.currentPassword}</p>
          )}
        </div>

        {/* New Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-new-password"
            className="block text-xs font-medium text-zinc-300"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="admin-new-password"
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                if (errors.newPassword) {
                  setErrors((prev) => ({ ...prev, newPassword: '' }))
                }
              }}
              placeholder="New password (at least 6 characters)"
              autoComplete="new-password"
              className={inputClass(Boolean(errors.newPassword))}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs text-rose-300/95">{errors.newPassword}</p>
          )}
        </div>

        {/* Confirm New Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="admin-confirm-password"
            className="block text-xs font-medium text-zinc-300"
          >
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="admin-confirm-password"
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: '' }))
                }
              }}
              placeholder="Confirm new password"
              autoComplete="new-password"
              className={inputClass(Boolean(errors.confirmPassword))}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-rose-300/95">{errors.confirmPassword}</p>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        title="Reset password"
        description="Do you want to reset your password? คุณยืนยันที่จะเปลี่ยนรหัสผ่านใหม่ใช่หรือไม่"
        cancelLabel="Cancel"
        confirmLabel="Reset"
        variant="amber"
        onConfirm={handleConfirmReset}
      />
    </AdminLayout>
  )
}
