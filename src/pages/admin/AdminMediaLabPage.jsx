import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import {
  Box,
  Check,
  Copy,
  Eye,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  Power,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useBlogData } from '@/context/useBlogData'
import { MAX_IMAGE_SIZE_BYTES, resizeImageToDataUrl } from '@/lib/imageUpload'
import {
  LAB_ENGINE_OPTIONS,
  SPACE_GALLERY_IMAGES,
  deleteInlineMedia,
  listUploadedMedia,
  loadLabPresets,
  saveInlineMedia,
  saveLabPresets,
} from '@/lib/inlineMedia'
import { showObsidianToast } from '@/lib/obsidianToast'

const InteractiveSpaceLab = lazy(() => import('@/components/three/InteractiveSpaceLab'))
const EventHorizonEscapeLab = lazy(
  () => import('@/components/three/EventHorizonEscapeLab'),
)

const ENGINE_TO_CATEGORY = {
  spacetime: 'Space & Time',
  optics: 'Engineering',
  galaxy: 'Design',
}

const SLUG_RE = /^[a-z0-9-]+$/

export function AdminMediaLabPage() {
  const { articles, categories } = useBlogData()
  const fileInputRef = useRef(null)

  const [activeTab, setActiveTab] = useState('images') // 'images' | 'labs'

  // Image Library state
  const [uploadedImages, setUploadedImages] = useState(() => listUploadedMedia())
  const [imageFilter, setImageFilter] = useState('all') // 'all' | 'uploaded' | 'gallery'
  const [imageSearch, setImageSearch] = useState('')
  const [previewImage, setPreviewImage] = useState(null)
  const [imageToDelete, setImageToDelete] = useState(null)
  const [copiedKey, setCopiedKey] = useState('')

  // 3D Lab Manager state
  const [labPresets, setLabPresets] = useState(() => loadLabPresets())
  const [previewLab, setPreviewLab] = useState(null)
  const [labToDelete, setLabToDelete] = useState(null)
  const [labFormOpen, setLabFormOpen] = useState(false)
  const [editingLabId, setEditingLabId] = useState(null)
  const [labIdInput, setLabIdInput] = useState('')
  const [labTitleInput, setLabTitleInput] = useState('')
  const [labCategoryInput, setLabCategoryInput] = useState(
    categories[0]?.name || 'Space & Time',
  )
  const [labEngineInput, setLabEngineInput] = useState('event-horizon')
  const [labDescInput, setLabDescInput] = useState('')
  const [labFormError, setLabFormError] = useState('')

  const allImages = useMemo(() => {
    const uploaded = uploadedImages.map((item) => ({
      key: item.token,
      src: item.dataUrl,
      markdownSrc: item.token,
      label: item.name,
      source: 'uploaded',
      sizeKb: item.sizeKb,
    }))
    const gallery = SPACE_GALLERY_IMAGES.map((item) => ({
      key: item.src,
      src: item.src,
      markdownSrc: item.src,
      label: item.label,
      source: 'gallery',
      sizeKb: null,
    }))
    return [...uploaded, ...gallery]
  }, [uploadedImages])

  const filteredImages = useMemo(() => {
    const q = imageSearch.trim().toLowerCase()
    return allImages.filter((item) => {
      if (imageFilter !== 'all' && item.source !== imageFilter) return false
      if (!q) return true
      return (
        item.label.toLowerCase().includes(q) ||
        item.markdownSrc.toLowerCase().includes(q)
      )
    })
  }, [allImages, imageFilter, imageSearch])

  const getImageUsageCount = (markdownSrc) =>
    articles.filter(
      (a) =>
        a.image === markdownSrc ||
        (a.content && a.content.includes(markdownSrc)),
    ).length

  const getLabUsageCount = (token) =>
    articles.filter((a) => a.content && a.content.includes(token)).length

  const handleCopyText = async (key, text, toastTitle) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      showObsidianToast({
        title: toastTitle,
        description: text,
      })
      setTimeout(() => setCopiedKey(''), 1800)
    } catch {
      showObsidianToast({
        title: 'Copy failed',
        description: 'ไม่สามารถคัดลอกลงคลิปบอร์ดได้',
        variant: 'error',
      })
    }
  }

  const handleUploadImages = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length === 0) return

    let uploadedCount = 0
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        showObsidianToast({
          title: 'Skipped large file',
          description: `${file.name} มีขนาดเกิน 2MB`,
          variant: 'error',
        })
        continue
      }
      try {
        const dataUrl = await resizeImageToDataUrl(file, 960)
        const cleanName = file.name.replace(/\.[^.]+$/, '')
        saveInlineMedia(dataUrl, cleanName)
        uploadedCount += 1
      } catch {
        // Ignore individual failed file
      }
    }

    if (uploadedCount > 0) {
      setUploadedImages(listUploadedMedia())
      showObsidianToast({
        title: 'Uploaded to Image Library',
        description: `อัปโหลดรูปภาพเข้าคลังสำเร็จ ${uploadedCount} ไฟล์`,
      })
    }
  }

  const handleConfirmDeleteImage = () => {
    if (!imageToDelete) return
    deleteInlineMedia(imageToDelete.markdownSrc)
    setUploadedImages(listUploadedMedia())
    showObsidianToast({
      title: 'Deleted image',
      description: `ลบรูปภาพ "${imageToDelete.label}" ออกจากคลังเรียบร้อยแล้ว`,
    })
    setImageToDelete(null)
  }

  // 3D Lab handlers
  const openCreateLabForm = () => {
    setEditingLabId(null)
    setLabIdInput('')
    setLabTitleInput('')
    setLabCategoryInput(categories[0]?.name || 'Space & Time')
    setLabEngineInput('event-horizon')
    setLabDescInput('')
    setLabFormError('')
    setLabFormOpen(true)
  }

  const openEditLabForm = (lab) => {
    setEditingLabId(lab.id)
    setLabIdInput(lab.id)
    setLabTitleInput(lab.title)
    setLabCategoryInput(lab.category)
    setLabEngineInput(lab.engine || lab.id)
    setLabDescInput(lab.description)
    setLabFormError('')
    setLabFormOpen(true)
  }

  const handleSaveLabPreset = (event) => {
    event.preventDefault()
    setLabFormError('')

    const slug = labIdInput.trim().toLowerCase()
    const title = labTitleInput.trim()
    const description = labDescInput.trim()

    if (!title) {
      setLabFormError('กรุณากรอกชื่อ 3D Lab')
      return
    }
    if (!editingLabId) {
      if (!slug || !SLUG_RE.test(slug)) {
        setLabFormError('Token ID ต้องใช้เฉพาะตัวอักษรพิมพ์เล็ก a-z, ตัวเลข 0-9 และขีดกลาง (-)')
        return
      }
      if (labPresets.some((item) => item.id === slug)) {
        setLabFormError(`Token "::lab[${slug}]" ถูกใช้งานแล้ว`)
        return
      }
    }

    let nextList
    if (editingLabId) {
      nextList = labPresets.map((item) =>
        item.id === editingLabId
          ? {
              ...item,
              title,
              category: labCategoryInput,
              engine: labEngineInput,
              description,
            }
          : item,
      )
      showObsidianToast({
        title: 'Updated 3D Lab',
        description: `อัปเดต "${title}" เรียบร้อยแล้ว`,
      })
    } else {
      const newPreset = {
        id: slug,
        token: `::lab[${slug}]`,
        engine: labEngineInput,
        title,
        category: labCategoryInput,
        description:
          description || 'โมดูลห้องทดลอง 3 มิติแบบโต้ตอบสำหรับฝังในบทความ',
        enabled: true,
        builtIn: false,
      }
      nextList = [...labPresets, newPreset]
      showObsidianToast({
        title: 'Created 3D Lab preset',
        description: `สร้าง ${newPreset.token} เรียบร้อยแล้ว`,
      })
    }

    setLabPresets(nextList)
    saveLabPresets(nextList)
    setLabFormOpen(false)
  }

  const handleToggleLabEnabled = (labId) => {
    const nextList = labPresets.map((item) =>
      item.id === labId ? { ...item, enabled: !item.enabled } : item,
    )
    setLabPresets(nextList)
    saveLabPresets(nextList)
    const target = nextList.find((item) => item.id === labId)
    showObsidianToast({
      title: target?.enabled ? '3D Lab enabled' : '3D Lab disabled',
      description: `${target?.title} (${target?.enabled ? 'เปิดใช้งานในตัวแก้ไขบทความแล้ว' : 'ซ่อนจากตัวแก้ไขบทความแล้ว'})`,
      variant: 'info',
    })
  }

  const handleConfirmDeleteLab = () => {
    if (!labToDelete) return
    const nextList = labPresets.filter((item) => item.id !== labToDelete.id)
    setLabPresets(nextList)
    saveLabPresets(nextList)
    showObsidianToast({
      title: 'Deleted 3D Lab preset',
      description: `ลบ "${labToDelete.title}" เรียบร้อยแล้ว`,
    })
    setLabToDelete(null)
  }

  return (
    <AdminLayout
      title="Media & 3D Lab"
      subtitle="จัดการคลังไฟล์รูปภาพและโมดูลห้องทดลอง 3 มิติสำหรับแทรกในบทความ"
      headerActions={
        activeTab === 'images' ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleUploadImages}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-ivory rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload image</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={openCreateLabForm}
            className="btn-ivory rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New 3D Lab</span>
          </button>
        )
      }
    >
      <div className="space-y-6">
        {/* Top Segmented Tabs */}
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-zinc-950/80 p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              activeTab === 'images'
                ? 'bg-amber-200/15 text-amber-100 border border-amber-200/30 shadow-[0_0_16px_rgba(253,230,138,0.12)]'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Image Library</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
              {allImages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('labs')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              activeTab === 'labs'
                ? 'bg-amber-200/15 text-amber-100 border border-amber-200/30 shadow-[0_0_16px_rgba(253,230,138,0.12)]'
                : 'text-zinc-400 hover:text-white border border-transparent'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>3D Lab Manager</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
              {labPresets.length}
            </span>
          </button>
        </div>

        {/* TAB 1: IMAGE LIBRARY */}
        {activeTab === 'images' && (
          <div className="space-y-5">
            {/* Filter & Search Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={imageSearch}
                  onChange={(e) => setImageSearch(e.target.value)}
                  placeholder="Search images..."
                  className="w-full h-10 rounded-xl border border-white/10 bg-white/5 pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45"
                />
                {imageSearch && (
                  <button
                    type="button"
                    onClick={() => setImageSearch('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5">
                {[
                  { id: 'all', label: `All (${allImages.length})` },
                  { id: 'uploaded', label: `Uploaded (${uploadedImages.length})` },
                  { id: 'gallery', label: `Space Gallery (${SPACE_GALLERY_IMAGES.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setImageFilter(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      imageFilter === f.id
                        ? 'bg-white/14 text-white border border-white/20'
                        : 'text-zinc-400 hover:text-white border border-white/8'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Grid */}
            {filteredImages.length === 0 ? (
              <div className="luxury-card py-16 text-center space-y-3">
                <Layers className="w-8 h-8 text-zinc-600 mx-auto" />
                <p className="text-sm text-zinc-400">ไม่พบไฟล์รูปภาพในหมวดนี้</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredImages.map((img) => {
                  const usageCount = getImageUsageCount(img.markdownSrc)
                  const markdownSnippet = `![${img.label}](${img.markdownSrc})`
                  const isCopied = copiedKey === img.key

                  return (
                    <div
                      key={img.key}
                      className="luxury-card overflow-hidden flex flex-col group"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-zinc-950">
                        <img
                          src={img.src}
                          alt={img.label}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md border ${
                              img.source === 'uploaded'
                                ? 'bg-amber-200/20 border-amber-200/40 text-amber-100'
                                : 'bg-black/65 border-white/15 text-zinc-200'
                            }`}
                          >
                            {img.source === 'uploaded' ? 'Uploaded' : 'Gallery'}
                          </span>
                          {img.sizeKb && (
                            <span className="rounded-full bg-black/65 border border-white/12 px-2 py-0.5 text-[10px] text-zinc-300">
                              {img.sizeKb} KB
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="text-sm font-medium text-white truncate">
                            {img.label}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-zinc-500">
                            <span className="font-mono truncate max-w-44">
                              {img.markdownSrc}
                            </span>
                            <span className="shrink-0">
                              ใช้ใน {usageCount} โพสต์
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 pt-2 border-t border-white/8">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(img.key, markdownSnippet, 'Copied Markdown')
                            }
                            className="flex-1 glass-pill rounded-xl py-2 px-3 text-xs font-medium text-zinc-200 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-amber-200" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-amber-200/80" />
                                <span>Copy MD</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setPreviewImage(img)}
                            aria-label={`Preview ${img.label}`}
                            className="w-9 h-9 rounded-xl border border-white/10 hover:border-white/25 hover:bg-white/8 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {img.source === 'uploaded' && (
                            <button
                              type="button"
                              onClick={() => setImageToDelete(img)}
                              aria-label={`Delete ${img.label}`}
                              className="w-9 h-9 rounded-xl border border-white/10 hover:border-rose-400/35 hover:bg-rose-500/10 flex items-center justify-center text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 3D LAB MANAGER */}
        {activeTab === 'labs' && (
          <div className="space-y-5">
            {/* Create / Edit 3D Lab Form */}
            {labFormOpen && (
              <form
                onSubmit={handleSaveLabPreset}
                className="luxury-card p-6 sm:p-7 space-y-5 border-amber-200/25"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-200" />
                    <h2 className="section-heading text-base text-white">
                      {editingLabId ? 'Edit 3D Lab preset' : 'Create new 3D Lab preset'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLabFormOpen(false)}
                    aria-label="Close form"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {labFormError && (
                  <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                    {labFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-300">
                      Lab Title
                    </label>
                    <input
                      type="text"
                      value={labTitleInput}
                      onChange={(e) => setLabTitleInput(e.target.value)}
                      placeholder="e.g. 3D Wormhole Time Simulator"
                      className="w-full h-11 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-300">
                      Token ID (ใช้ใน ::lab[token])
                    </label>
                    <input
                      type="text"
                      value={labIdInput}
                      disabled={Boolean(editingLabId)}
                      onChange={(e) => setLabIdInput(e.target.value)}
                      placeholder="e.g. wormhole-lab"
                      className={`w-full h-11 rounded-xl border px-4 text-sm font-mono focus:outline-none ${
                        editingLabId
                          ? 'border-white/8 bg-white/3 text-zinc-500 cursor-not-allowed'
                          : 'border-white/10 bg-white/5 text-white placeholder:text-zinc-500 focus:border-amber-200/45'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-300">
                      3D Engine Template
                    </label>
                    <Select value={labEngineInput} onValueChange={setLabEngineInput}>
                      <SelectTrigger className="h-11! w-full rounded-xl border-white/10 bg-white/5 text-sm text-zinc-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        position="popper"
                        side="bottom"
                        sideOffset={6}
                        align="start"
                        className="rounded-xl border-white/12 bg-zinc-950/96 text-zinc-200 backdrop-blur-2xl"
                      >
                        {LAB_ENGINE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-zinc-300">
                      Category
                    </label>
                    <Select value={labCategoryInput} onValueChange={setLabCategoryInput}>
                      <SelectTrigger className="h-11! w-full rounded-xl border-white/10 bg-white/5 text-sm text-zinc-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        position="popper"
                        side="bottom"
                        sideOffset={6}
                        align="start"
                        className="rounded-xl border-white/12 bg-zinc-950/96 text-zinc-200 backdrop-blur-2xl"
                      >
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={labDescInput}
                    onChange={(e) => setLabDescInput(e.target.value)}
                    placeholder="คำอธิบายสั้นๆ ว่าห้องทดลอง 3 มิตินี้จำลองปรากฏการณ์อะไร..."
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setLabFormOpen(false)}
                    className="glass-pill rounded-full px-5 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-ivory rounded-full px-6 py-2 text-xs font-semibold cursor-pointer"
                  >
                    {editingLabId ? 'Save changes' : 'Create 3D Lab'}
                  </button>
                </div>
              </form>
            )}

            {/* 3D Lab Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {labPresets.map((lab) => {
                const usageCount = getLabUsageCount(lab.token)
                const isCopied = copiedKey === lab.token

                return (
                  <div
                    key={lab.id}
                    className={`luxury-card p-5 sm:p-6 flex flex-col justify-between gap-4 transition ${
                      lab.enabled ? '' : 'opacity-60'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-amber-200/12 border border-amber-200/30 flex items-center justify-center text-amber-200 shrink-0">
                            <Box className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="section-heading text-base text-white truncate">
                              {lab.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-[11px] text-amber-200/90">
                                {lab.token}
                              </span>
                              <span className="text-zinc-600">·</span>
                              <span className="text-[11px] text-zinc-400">
                                {lab.category}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border shrink-0 ${
                            lab.enabled
                              ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                              : 'bg-zinc-800 border-white/10 text-zinc-400'
                          }`}
                        >
                          {lab.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </div>

                      <p className="text-xs font-light text-zinc-400 leading-relaxed">
                        {lab.description}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                        <span>Engine: {lab.engine || lab.id}</span>
                        <span>·</span>
                        <span>ฝังอยู่ใน {usageCount} บทความ</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/8">
                      <button
                        type="button"
                        onClick={() => setPreviewLab(lab)}
                        className="btn-ivory rounded-xl px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Live 3D Preview</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(lab.token, lab.token, 'Copied 3D Lab token')
                        }
                        className="glass-pill rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-amber-200" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-amber-200/80" />
                        )}
                        <span>{isCopied ? 'Copied' : 'Copy token'}</span>
                      </button>

                      <div className="ml-auto flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleLabEnabled(lab.id)}
                          title={lab.enabled ? 'Disable 3D Lab' : 'Enable 3D Lab'}
                          className="w-9 h-9 rounded-xl border border-white/10 hover:border-amber-200/35 hover:bg-amber-200/10 flex items-center justify-center text-zinc-400 hover:text-amber-200 transition cursor-pointer"
                        >
                          <Power className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditLabForm(lab)}
                          aria-label={`Edit ${lab.title}`}
                          className="w-9 h-9 rounded-xl border border-white/10 hover:border-amber-200/35 hover:bg-amber-200/10 flex items-center justify-center text-zinc-400 hover:text-amber-200 transition cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {!lab.builtIn && (
                          <button
                            type="button"
                            onClick={() => setLabToDelete(lab)}
                            aria-label={`Delete ${lab.title}`}
                            className="w-9 h-9 rounded-xl border border-white/10 hover:border-rose-400/35 hover:bg-rose-500/10 flex items-center justify-center text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Image Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-3xl border border-white/12 bg-zinc-950/95 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="text-sm font-medium text-white truncate">
                {previewImage.label}
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close image preview"
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[72vh] overflow-hidden">
              <img
                src={previewImage.src}
                alt={previewImage.label}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Live 3D Lab Preview Modal */}
      {previewLab && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewLab(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-3xl border border-white/12 bg-zinc-950/96 p-5 sm:p-6 shadow-2xl space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-amber-200">
                  Live 3D Lab Preview · {previewLab.token}
                </div>
                <div className="section-heading text-lg text-white">
                  {previewLab.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLab(null)}
                aria-label="Close 3D preview"
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Suspense
              fallback={
                <div className="h-80 flex items-center justify-center text-xs text-zinc-400">
                  Loading Three.js 3D Lab...
                </div>
              }
            >
              {(previewLab.engine || previewLab.id) === 'event-horizon' ? (
                <EventHorizonEscapeLab />
              ) : (
                <InteractiveSpaceLab
                  category={
                    ENGINE_TO_CATEGORY[previewLab.engine || previewLab.id] ||
                    'Space & Time'
                  }
                />
              )}
            </Suspense>
          </div>
        </div>
      )}

      {/* Delete Image Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(imageToDelete)}
        onOpenChange={(open) => {
          if (!open) setImageToDelete(null)
        }}
        title="Delete image"
        description={
          imageToDelete
            ? `Do you want to delete "${imageToDelete.label}" from the Image Library?`
            : ''
        }
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDeleteImage}
      />

      {/* Delete Custom 3D Lab Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(labToDelete)}
        onOpenChange={(open) => {
          if (!open) setLabToDelete(null)
        }}
        title="Delete 3D Lab"
        description={
          labToDelete
            ? `Do you want to delete "${labToDelete.title}" (${labToDelete.token})?`
            : ''
        }
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDeleteLab}
      />
    </AdminLayout>
  )
}
