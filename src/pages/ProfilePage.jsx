import { useRef, useState } from 'react'
import { Check, Trash2, Upload } from 'lucide-react'
import { MemberAvatar } from '@/components/member/MemberAvatar'
import { MemberLayout } from '@/components/member/MemberLayout'
import { useAuth } from '@/context/useAuth'
import { showObsidianToast } from '@/lib/obsidianToast'

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024

const resizeImageToDataUrl = (file, maxDimension = 320) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result || ''))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/webp', 0.85))
      }
      img.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ภาพได้'))
      img.src = String(reader.result || '')
    }
    reader.onerror = () => reject(new Error('ไม่สามารถอัปโหลดไฟล์ได้'))
    reader.readAsDataURL(file)
  })

export function ProfilePage() {
  const { currentUser, updateProfile } = useAuth()
  const fileInputRef = useRef(null)

  const [name, setName] = useState(currentUser?.name || '')
  const [username, setUsername] = useState(currentUser?.username || '')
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

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showObsidianToast({
        title: 'Image too large',
        description: 'ขนาดไฟล์รูปภาพต้องไม่เกิน 2MB',
        variant: 'error',
      })
      return
    }

    try {
      const dataUrl = await resizeImageToDataUrl(file)
      setAvatar(dataUrl)
      setJustSaved(false)
    } catch (error) {
      showObsidianToast({
        title: 'Upload failed',
        description: error.message || 'ไม่สามารถประมวลผลรูปภาพได้',
        variant: 'error',
      })
    }
  }

  const handleRemoveAvatar = () => {
    setAvatar('')
    setJustSaved(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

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

    const result = updateProfile({ name, username, avatar })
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
    `w-full h-11 rounded-xl border bg-white/5 backdrop-blur-xl px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
      hasError
        ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
        : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
    }`

  return (
    <MemberLayout
      title="Profile"
      subtitle="จัดการรูปโปรไฟล์และข้อมูลบัญชีของคุณบน My-Dimension"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Avatar Upload Row */}
        <div
          className="intro-item flex flex-col sm:flex-row sm:items-center gap-5 pb-7 border-b border-white/10"
          style={{ '--intro-d': '120ms' }}
        >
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
                  onClick={handleRemoveAvatar}
                  className="rounded-full border border-white/10 hover:border-rose-400/35 hover:bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:text-rose-200 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Use default</span>
                </button>
              )}
            </div>

            <p className="text-xs font-light text-zinc-500">
              รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 2MB (หากไม่มีรูปจะแสดงภาพโปรไฟล์มาตรฐาน)
            </p>
          </div>
        </div>

        {/* Profile Form Fields */}
        <div className="space-y-5 max-w-lg">
          {/* Name */}
          <div className="intro-item space-y-1.5" style={{ '--intro-d': '170ms' }}>
            <label htmlFor="profile-name" className="block text-xs font-medium text-zinc-300">
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setJustSaved(false)
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
              }}
              placeholder="Full name"
              className={inputClass(Boolean(errors.name))}
            />
            {errors.name && (
              <p className="text-xs text-rose-300/95">{errors.name}</p>
            )}
          </div>

          {/* Username */}
          <div className="intro-item space-y-1.5" style={{ '--intro-d': '220ms' }}>
            <label htmlFor="profile-username" className="block text-xs font-medium text-zinc-300">
              Username
            </label>
            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setJustSaved(false)
                if (errors.username) setErrors((prev) => ({ ...prev, username: '' }))
              }}
              placeholder="Username"
              className={inputClass(Boolean(errors.username))}
            />
            {errors.username && (
              <p className="text-xs text-rose-300/95">{errors.username}</p>
            )}
          </div>

          {/* Email (Read-only) */}
          <div className="intro-item space-y-1.5" style={{ '--intro-d': '270ms' }}>
            <label htmlFor="profile-email" className="block text-xs font-medium text-zinc-400">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="w-full h-11 rounded-xl border border-white/8 bg-white/3 px-4 text-sm text-zinc-500 cursor-not-allowed"
            />
          </div>

          {/* Save Button */}
          <div
            className="intro-item pt-2 flex items-center gap-4"
            style={{ '--intro-d': '320ms' }}
          >
            <button
              type="submit"
              className="btn-ivory rounded-full px-8 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Save
            </button>

            {justSaved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200">
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </span>
            )}
          </div>
        </div>
      </form>
    </MemberLayout>
  )
}
