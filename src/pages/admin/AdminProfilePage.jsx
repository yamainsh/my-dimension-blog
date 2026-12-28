import { useRef, useState } from 'react'
import { Check, Trash2, Upload } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { MemberAvatar } from '@/components/member/MemberAvatar'
import { useAuth } from '@/context/useAuth'
import { MAX_IMAGE_SIZE_BYTES, resizeImageToDataUrl } from '@/lib/imageUpload'
import { showObsidianToast } from '@/lib/obsidianToast'

export function AdminProfilePage() {
  const { currentUser, updateProfile } = useAuth()
  const fileInputRef = useRef(null)

  const [name, setName] = useState(currentUser?.name || '')
  const [username, setUsername] = useState(currentUser?.username || '')
  const [bio, setBio] = useState(currentUser?.bio || '')
  const [avatar, setAvatar] = useState(currentUser?.avatar || '')
  const [errors, setErrors] = useState({})
  const [justSaved, setJustSaved] = useState(false)

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showObsidianToast({
        title: 'Invalid file format',
        description: 'กรุณาเลือกไฟล์รูปภาพ (JPG, PNG หรือ WebP)',
        variant: 'error',
      })
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      showObsidianToast({
        title: 'Image too large',
        description: 'ขนาดไฟล์รูปภาพต้องไม่เกิน 2MB',
        variant: 'error',
      })
      return
    }

    try {
      const dataUrl = await resizeImageToDataUrl(file, 320)
      setAvatar(dataUrl)
      setJustSaved(false)
    } catch (error) {
      showObsidianToast({
        title: 'Upload failed',
        description: error.message || 'ไม่สามารถอัปโหลดรูปภาพได้',
        variant: 'error',
      })
    }
  }

  const handleSubmit = (event) => {
    event?.preventDefault()

    const nextErrors = {}
    if (!name.trim()) {
      nextErrors.name = 'กรุณากรอกชื่อของคุณ'
    }
    if (!username.trim()) {
      nextErrors.username = 'กรุณากรอก Username'
    } else if (username.trim().length < 3) {
      nextErrors.username = 'Username ต้องมีอย่างน้อย 3 ตัวอักษร'
    } else if (/\s/.test(username.trim())) {
      nextErrors.username = 'Username ต้องไม่มีช่องว่าง'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const result = updateProfile({ name, username, avatar, bio })
    if (!result.ok) {
      setErrors({ [result.field]: result.message })
      showObsidianToast({
        title: 'Update failed',
        description: result.message,
        variant: 'error',
      })
      return
    }

    setErrors({})
    setJustSaved(true)
    showObsidianToast({
      title: 'Saved profile',
      description: 'Your profile has been successfully updated.',
    })
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white/5 backdrop-blur-xl px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
      hasError
        ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
        : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
    }`

  return (
    <AdminLayout
      title="Profile"
      subtitle="จัดการข้อมูลส่วนตัว รูปโปรไฟล์ และประวัติผู้เขียน"
      headerActions={
        <div className="flex items-center gap-3">
          {justSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200">
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-ivory rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Save
          </button>
        </div>
      }
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="luxury-card p-6 sm:p-8 lg:p-10 space-y-8"
      >
        {/* Avatar Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-7 border-b border-white/10">
          <MemberAvatar
            src={avatar}
            name={name || currentUser?.name}
            size="xl"
            className="border-amber-200/30 shadow-[0_0_28px_rgba(253,230,138,0.14)]"
          />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="glass-pill rounded-full px-5 py-2.5 text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-amber-200" />
                <span>Upload profile picture</span>
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatar('')
                    setJustSaved(false)
                  }}
                  className="rounded-full border border-white/10 hover:border-rose-400/35 hover:bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:text-rose-200 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Use default</span>
                </button>
              )}
            </div>
            <p className="text-xs font-light text-zinc-500">
              รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 2MB
            </p>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-5 max-w-xl">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-profile-name"
              className="block text-xs font-medium text-zinc-300"
            >
              Name
            </label>
            <input
              id="admin-profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setJustSaved(false)
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
              }}
              className={`h-11 ${inputClass(Boolean(errors.name))}`}
            />
            {errors.name && <p className="text-xs text-rose-300/95">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-profile-username"
              className="block text-xs font-medium text-zinc-300"
            >
              Username
            </label>
            <input
              id="admin-profile-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setJustSaved(false)
                if (errors.username) setErrors((prev) => ({ ...prev, username: '' }))
              }}
              className={`h-11 ${inputClass(Boolean(errors.username))}`}
            />
            {errors.username && (
              <p className="text-xs text-rose-300/95">{errors.username}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-profile-email"
              className="block text-xs font-medium text-zinc-400"
            >
              Email
            </label>
            <input
              id="admin-profile-email"
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="w-full h-11 rounded-xl border border-white/8 bg-white/3 px-4 text-sm text-zinc-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-profile-bio"
                className="block text-xs font-medium text-zinc-300"
              >
                Bio (max 240 letters)
              </label>
              <span className="text-[11px] text-zinc-500">{bio.length}/240</span>
            </div>
            <textarea
              id="admin-profile-bio"
              rows={4}
              maxLength={240}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value)
                setJustSaved(false)
              }}
              placeholder="Tell readers a little bit about yourself..."
              className={`py-3 resize-y ${inputClass(false)}`}
            />
          </div>
        </div>
      </form>
    </AdminLayout>
  )
}
