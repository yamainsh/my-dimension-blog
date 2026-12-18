import { useState } from 'react'
import { AlertDialog } from 'radix-ui'
import { Eye, EyeOff, KeyRound, X } from 'lucide-react'
import { MemberLayout } from '@/components/member/MemberLayout'
import { useAuth } from '@/context/useAuth'
import { showObsidianToast } from '@/lib/obsidianToast'

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  const validateForm = () => {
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

    return nextErrors
  }

  const handleOpenConfirm = (event) => {
    event.preventDefault()
    const nextErrors = validateForm()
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
    <MemberLayout
      title="Reset password"
      subtitle="เปลี่ยนรหัสผ่านเพื่อความปลอดภัยของบัญชีคุณ"
    >
      <form onSubmit={handleOpenConfirm} noValidate className="space-y-5 max-w-lg">
        {/* Current Password */}
        <div className="intro-item space-y-1.5" style={{ '--intro-d': '120ms' }}>
          <label
            htmlFor="reset-current-password"
            className="block text-xs font-medium text-zinc-300"
          >
            Current password
          </label>
          <div className="relative">
            <input
              id="reset-current-password"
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
        <div className="intro-item space-y-1.5" style={{ '--intro-d': '170ms' }}>
          <label
            htmlFor="reset-new-password"
            className="block text-xs font-medium text-zinc-300"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="reset-new-password"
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
        <div className="intro-item space-y-1.5" style={{ '--intro-d': '220ms' }}>
          <label
            htmlFor="reset-confirm-password"
            className="block text-xs font-medium text-zinc-300"
          >
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="reset-confirm-password"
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

        {/* Submit Button */}
        <div className="intro-item pt-3" style={{ '--intro-d': '270ms' }}>
          <button
            type="submit"
            className="btn-ivory rounded-full px-8 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Reset password
          </button>
        </div>
      </form>

      {/* Confirmation Dialog (Radix UI AlertDialog) */}
      <AlertDialog.Root open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/12 bg-zinc-950/95 backdrop-blur-2xl p-7 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_90px_rgba(0,0,0,0.95)] focus:outline-none">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                className="absolute right-4 top-4 w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </AlertDialog.Cancel>

            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-200/12 border border-amber-200/30 flex items-center justify-center text-amber-200 shadow-[0_0_24px_rgba(253,230,138,0.2)]">
                <KeyRound className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <AlertDialog.Title className="section-heading text-xl text-white">
                  Reset password
                </AlertDialog.Title>
                <AlertDialog.Description className="text-sm font-light text-zinc-400 leading-relaxed">
                  Do you want to reset your password? คุณยืนยันที่จะเปลี่ยนรหัสผ่านใหม่ใช่หรือไม่
                </AlertDialog.Description>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2 w-full">
                <AlertDialog.Cancel asChild>
                  <button
                    type="button"
                    className="glass-pill flex-1 rounded-full py-2.5 text-sm font-medium text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="btn-ivory flex-1 rounded-full py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </AlertDialog.Action>
              </div>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </MemberLayout>
  )
}
