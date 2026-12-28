import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Box,
  Eye,
  Heading2,
  Image as ImageIcon,
  ImagePlus,
  Link2,
  PenLine,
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
import { useAuth } from '@/context/useAuth'
import { useBlogData } from '@/context/useBlogData'
import { MAX_IMAGE_SIZE_BYTES, resizeImageToDataUrl } from '@/lib/imageUpload'
import {
  SPACE_GALLERY_IMAGES,
  listUploadedMedia,
  loadLabPresets,
  resolveMediaUrl,
  saveInlineMedia,
} from '@/lib/inlineMedia'
import { showObsidianToast } from '@/lib/obsidianToast'

const IMAGE_BLOCK_RE = /^!\[(.*?)\]\((.*?)\)$/
const LAB_BLOCK_RE = /^::lab\[(.*?)\]$/

export function AdminArticleFormPage() {
  const { articleId } = useParams()
  const isEditMode = Boolean(articleId)
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const inlineImageInputRef = useRef(null)
  const contentTextareaRef = useRef(null)

  const { currentUser } = useAuth()
  const { articles, categories, createArticle, updateArticle, deleteArticle } =
    useBlogData()

  const existingArticle = isEditMode
    ? articles.find((a) => Number(a.id) === Number(articleId))
    : null

  const [thumbnail, setThumbnail] = useState(existingArticle?.image || '')
  const [category, setCategory] = useState(
    existingArticle?.category || categories[0]?.name || 'Space & Time',
  )
  const [author, setAuthor] = useState(
    existingArticle?.author || currentUser?.name || 'Oreo',
  )
  const [title, setTitle] = useState(existingArticle?.title || '')
  const [description, setDescription] = useState(existingArticle?.description || '')
  const [content, setContent] = useState(existingArticle?.content || '')
  const [errors, setErrors] = useState({})
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Rich content editor toolbar states
  const [editorMode, setEditorMode] = useState('write') // 'write' | 'preview'
  const [activeToolPanel, setActiveToolPanel] = useState(null) // null | 'image' | 'lab'
  const [imagePanelTab, setImagePanelTab] = useState('upload') // 'upload' | 'gallery' | 'url'
  const [inlineCaption, setInlineCaption] = useState('')
  const [inlineImageUrl, setInlineImageUrl] = useState('')
  const [uploadedLibrary, setUploadedLibrary] = useState(() => listUploadedMedia())
  const availableLabs = loadLabPresets()
  const activeLabs = availableLabs.filter((lab) => lab.enabled !== false)

  const insertAtCursor = (snippet) => {
    const textarea = contentTextareaRef.current
    if (!textarea) {
      setContent((prev) => (prev ? `${prev}\n\n${snippet}` : snippet))
      return
    }

    const start = textarea.selectionStart ?? content.length
    const end = textarea.selectionEnd ?? content.length
    const before = content.slice(0, start)
    const after = content.slice(end)

    const prefix = before.length > 0 && !before.endsWith('\n\n')
      ? before.endsWith('\n')
        ? '\n'
        : '\n\n'
      : ''
    const suffix = after.length > 0 && !after.startsWith('\n\n')
      ? after.startsWith('\n')
        ? '\n'
        : '\n\n'
      : ''

    const nextValue = `${before}${prefix}${snippet}${suffix}${after}`
    setContent(nextValue)
    if (errors.content) setErrors((prev) => ({ ...prev, content: '' }))

    const nextCursor = before.length + prefix.length + snippet.length + suffix.length
    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(nextCursor, nextCursor)
    })
  }

  const handleThumbnailUpload = async (event) => {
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
      const dataUrl = await resizeImageToDataUrl(file, 960)
      setThumbnail(dataUrl)
    } catch (error) {
      showObsidianToast({
        title: 'Upload failed',
        description: error.message || 'ไม่สามารถอัปโหลดรูปภาพได้',
        variant: 'error',
      })
    }
  }

  const handleInlineImageUpload = async (event) => {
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
      const dataUrl = await resizeImageToDataUrl(file, 960)
      const caption = inlineCaption.trim() || file.name.replace(/\.[^.]+$/, '')
      const mediaToken = saveInlineMedia(dataUrl, caption)
      setUploadedLibrary(listUploadedMedia())
      insertAtCursor(`![${caption}](${mediaToken})`)
      setInlineCaption('')
      setActiveToolPanel(null)
      showObsidianToast({
        title: 'Inserted image',
        description: 'แทรกรูปภาพลงในเนื้อหาบทความเรียบร้อยแล้ว',
      })
    } catch (error) {
      showObsidianToast({
        title: 'Upload failed',
        description: error.message || 'ไม่สามารถอัปโหลดรูปภาพได้',
        variant: 'error',
      })
    }
  }

  const handleInsertGalleryImage = (item) => {
    const caption = inlineCaption.trim() || item.label
    insertAtCursor(`![${caption}](${item.src})`)
    setInlineCaption('')
    setActiveToolPanel(null)
    showObsidianToast({
      title: 'Inserted image',
      description: `แทรกภาพ "${caption}" ลงในบทความแล้ว`,
    })
  }

  const handleInsertUrlImage = () => {
    const trimmedUrl = inlineImageUrl.trim()
    if (!trimmedUrl) {
      showObsidianToast({
        title: 'Image URL required',
        description: 'กรุณาวางลิงก์รูปภาพก่อนแทรก',
        variant: 'error',
      })
      return
    }
    const caption = inlineCaption.trim() || 'ภาพประกอบบทความ'
    insertAtCursor(`![${caption}](${trimmedUrl})`)
    setInlineCaption('')
    setInlineImageUrl('')
    setActiveToolPanel(null)
    showObsidianToast({
      title: 'Inserted image',
      description: 'แทรกรูปภาพจาก URL ลงในบทความแล้ว',
    })
  }

  const handleInsertLab = (preset) => {
    insertAtCursor(preset.token)
    setActiveToolPanel(null)
    showObsidianToast({
      title: 'Inserted 3D Lab',
      description: `แทรก ${preset.title} ลงในบทความเรียบร้อยแล้ว`,
    })
  }

  const validate = () => {
    const nextErrors = {}
    if (!title.trim()) nextErrors.title = 'กรุณากรอกชื่อบทความ'
    if (!category.trim()) nextErrors.category = 'กรุณาเลือกหมวดหมู่'
    if (!description.trim()) nextErrors.description = 'กรุณากรอกบทนำของบทความ'
    if (!content.trim()) nextErrors.content = 'กรุณากรอกเนื้อหาบทความ'
    return nextErrors
  }

  const handleSave = (status) => {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      showObsidianToast({
        title: 'Missing required fields',
        description: 'กรุณากรอกข้อมูลบทความให้ครบถ้วนก่อนบันทึก',
        variant: 'error',
      })
      return
    }

    const payload = {
      title,
      category,
      description,
      content,
      image: thumbnail,
      author,
      status,
    }

    if (isEditMode) {
      const result = updateArticle(articleId, payload)
      if (!result.ok) {
        showObsidianToast({
          title: 'Update failed',
          description: result.message,
          variant: 'error',
        })
        return
      }
      showObsidianToast({
        title:
          status === 'published'
            ? 'Update article and published'
            : 'Update article and saved as draft',
        description:
          status === 'published'
            ? 'บันทึกการแก้ไขและเผยแพร่บทความเรียบร้อยแล้ว'
            : 'บันทึกการแก้ไขเป็นแบบร่างเรียบร้อยแล้ว',
      })
    } else {
      createArticle(payload)
      showObsidianToast({
        title:
          status === 'published'
            ? 'Create article and published'
            : 'Create article and saved as draft',
        description:
          status === 'published'
            ? 'สร้างและเผยแพร่บทความเรียบร้อยแล้ว'
            : 'สร้างบทความและบันทึกเป็นแบบร่างเรียบร้อยแล้ว',
      })
    }

    navigate('/admin/articles')
  }

  const handleConfirmDelete = () => {
    deleteArticle(articleId)
    setDeleteDialogOpen(false)
    showObsidianToast({
      title: 'Deleted article',
      description: 'ลบบทความเรียบร้อยแล้ว',
    })
    navigate('/admin/articles')
  }

  const renderContentPreview = () => {
    const blocks = content
      .split(/\n\n+/)
      .map((b) => b.trim())
      .filter(Boolean)

    if (blocks.length === 0) {
      return (
        <div className="py-12 text-center text-xs text-zinc-500">
          ยังไม่มีเนื้อหาสำหรับแสดงตัวอย่าง
        </div>
      )
    }

    return (
      <div className="space-y-5">
        {blocks.map((block, index) => {
          if (block.startsWith('## ')) {
            return (
              <h2
                key={index}
                className="section-heading text-xl text-white pt-2 border-t border-white/8 first:border-0 first:pt-0"
              >
                {block.replace(/^##\s+/, '')}
              </h2>
            )
          }

          const imgMatch = block.match(IMAGE_BLOCK_RE)
          if (imgMatch) {
            const alt = imgMatch[1]
            const resolvedSrc = resolveMediaUrl(imgMatch[2])
            return (
              <figure
                key={index}
                className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 max-w-xl"
              >
                {resolvedSrc ? (
                  <img
                    src={resolvedSrc}
                    alt={alt}
                    className="w-full h-52 object-cover"
                  />
                ) : (
                  <div className="h-36 flex items-center justify-center text-xs text-zinc-500">
                    ไม่พบไฟล์รูปภาพ ({imgMatch[2]})
                  </div>
                )}
                {alt && (
                  <figcaption className="px-4 py-2.5 text-xs text-zinc-400 border-t border-white/8 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-200/75 shrink-0" />
                    <span>{alt}</span>
                  </figcaption>
                )}
              </figure>
            )
          }

          const labMatch = block.match(LAB_BLOCK_RE)
          if (labMatch) {
            const preset = availableLabs.find((p) => p.id === labMatch[1])
            return (
              <div
                key={index}
                className="rounded-2xl border border-amber-200/30 bg-amber-200/6 p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-200/15 border border-amber-200/35 flex items-center justify-center text-amber-200 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-amber-200">
                    <span>Interactive 3D Lab Embed</span>
                    <span className="text-zinc-500">·</span>
                    <span className="font-mono text-zinc-300 normal-case">
                      {block}
                    </span>
                  </div>
                  <div className="section-heading text-sm text-white">
                    {preset ? preset.title : `3D Lab (${labMatch[1]})`}
                  </div>
                  <p className="text-xs font-light text-zinc-400 leading-relaxed">
                    {preset
                      ? preset.description
                      : 'โมดูล 3D Interactive จะแสดงผลเต็มรูปแบบบนหน้าอ่านบทความจริง'}
                  </p>
                </div>
              </div>
            )
          }

          return (
            <p
              key={index}
              className="text-sm font-light text-zinc-300 leading-[1.9] whitespace-pre-wrap"
            >
              {block}
            </p>
          )
        })}
      </div>
    )
  }

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white/5 backdrop-blur-xl px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
      hasError
        ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
        : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
    }`

  if (isEditMode && !existingArticle) {
    return (
      <AdminLayout title="Edit article">
        <div className="luxury-card p-10 text-center space-y-4">
          <p className="text-sm text-zinc-400">ไม่พบบทความที่ต้องการแก้ไข</p>
          <Link
            to="/admin/articles"
            className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Article management</span>
          </Link>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout
      title={isEditMode ? 'Edit article' : 'Create article'}
      subtitle={
        isEditMode
          ? `แก้ไขบทความ · สถานะปัจจุบัน: ${existingArticle?.status === 'published' ? 'Published' : 'Draft'}`
          : 'เขียนบทความใหม่ พร้อมแทรกรูปภาพประกอบและ 3D Lab แบบ Interactive'
      }
      headerActions={
        <>
          <button
            type="button"
            onClick={() => handleSave('draft')}
            className="glass-pill rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium text-zinc-200 hover:text-white cursor-pointer"
          >
            Save as draft
          </button>
          <button
            type="button"
            onClick={() => handleSave('published')}
            className="btn-ivory rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Save and publish
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <Link
          to="/admin/articles"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-amber-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Article management</span>
        </Link>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSave('published')
          }}
          className="luxury-card p-6 sm:p-8 lg:p-10 space-y-6"
        >
          {/* Thumbnail Image Upload */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-zinc-300">
              Thumbnail image
            </label>
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="w-full sm:w-80 aspect-16/10 rounded-2xl overflow-hidden border border-dashed border-white/15 bg-white/3 flex items-center justify-center relative">
                {thumbnail ? (
                  <img
                    src={thumbnail}
                    alt="Article thumbnail preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center space-y-2 p-4">
                    <ImagePlus className="w-8 h-8 text-zinc-600 mx-auto" />
                    <div className="text-xs text-zinc-500">No thumbnail selected</div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="glass-pill rounded-full px-5 py-2.5 text-xs font-medium text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-200" />
                  <span>Upload thumbnail image</span>
                </button>
                {thumbnail && (
                  <button
                    type="button"
                    onClick={() => setThumbnail('')}
                    className="rounded-full border border-white/10 hover:border-rose-400/35 hover:bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:text-rose-200 transition cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category + Author Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">
                Category
              </label>
              <Select
                value={category}
                onValueChange={(val) => {
                  setCategory(val)
                  if (errors.category) setErrors((prev) => ({ ...prev, category: '' }))
                }}
              >
                <SelectTrigger className="h-11! w-full rounded-xl border-white/10 bg-white/5 text-sm text-zinc-200 hover:bg-white/8 focus:border-amber-200/45">
                  <SelectValue placeholder="Select category" />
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
              {errors.category && (
                <p className="text-xs text-rose-300/95">{errors.category}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="article-author"
                className="block text-xs font-medium text-zinc-300"
              >
                Author name
              </label>
              <input
                id="article-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name"
                className={`h-11 ${inputClass(false)}`}
              />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="article-title"
              className="block text-xs font-medium text-zinc-300"
            >
              Title
            </label>
            <input
              id="article-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }))
              }}
              placeholder="Article title"
              className={`h-11 ${inputClass(Boolean(errors.title))}`}
            />
            {errors.title && (
              <p className="text-xs text-rose-300/95">{errors.title}</p>
            )}
          </div>

          {/* Introduction / Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="article-description"
                className="block text-xs font-medium text-zinc-300"
              >
                Introduction (max 220 letters)
              </label>
              <span className="text-[11px] text-zinc-500">
                {description.length}/220
              </span>
            </div>
            <textarea
              id="article-description"
              rows={3}
              maxLength={220}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: '' }))
                }
              }}
              placeholder="Write a short introduction for this article..."
              className={`py-3 resize-y ${inputClass(Boolean(errors.description))}`}
            />
            {errors.description && (
              <p className="text-xs text-rose-300/95">{errors.description}</p>
            )}
          </div>

          {/* Content + Rich Insert Toolbar (Image & 3D Lab) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="article-content"
                className="block text-xs font-medium text-zinc-300"
              >
                Content
              </label>

              {/* Write / Preview Mode Toggle */}
              <div className="inline-flex items-center rounded-full border border-white/10 bg-white/4 p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('write')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                    editorMode === 'write'
                      ? 'bg-amber-200/18 text-amber-100'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <PenLine className="w-3 h-3" />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('preview')
                    setActiveToolPanel(null)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                    editorMode === 'preview'
                      ? 'bg-amber-200/18 text-amber-100'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {/* Editor Action Toolbar */}
            {editorMode === 'write' && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-zinc-950/75 px-3 py-2">
                <button
                  type="button"
                  onClick={() => insertAtCursor('## หัวข้อย่อยใหม่')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/8 transition cursor-pointer"
                >
                  <Heading2 className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Heading</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveToolPanel((prev) => (prev === 'image' ? null : 'image'))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    activeToolPanel === 'image'
                      ? 'bg-amber-200/15 text-amber-100 border border-amber-200/30'
                      : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-200/90" />
                  <span>Insert image</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveToolPanel((prev) => (prev === 'lab' ? null : 'lab'))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    activeToolPanel === 'lab'
                      ? 'bg-amber-200/15 text-amber-100 border border-amber-200/30'
                      : 'text-zinc-300 hover:text-white hover:bg-white/8 border border-transparent'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-amber-200" />
                  <span>Insert 3D Lab</span>
                </button>

                <span className="ml-auto hidden sm:inline text-[11px] text-zinc-500">
                  รองรับ Markdown: `## หัวข้อ`, `![คำอธิบาย](รูป)`, `::lab[ชื่อ]`
                </span>
              </div>
            )}

            {/* Insert Image Panel */}
            {editorMode === 'write' && activeToolPanel === 'image' && (
              <div className="rounded-2xl border border-amber-200/20 bg-zinc-950/92 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setImagePanelTab('upload')}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        imagePanelTab === 'upload'
                          ? 'bg-amber-200/18 text-amber-100'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      อัปโหลดจากเครื่อง
                    </button>
                    <button
                      type="button"
                      onClick={() => setImagePanelTab('gallery')}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        imagePanelTab === 'gallery'
                          ? 'bg-amber-200/18 text-amber-100'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      คลังภาพอวกาศ
                    </button>
                    <button
                      type="button"
                      onClick={() => setImagePanelTab('url')}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        imagePanelTab === 'url'
                          ? 'bg-amber-200/18 text-amber-100'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      วางลิงก์ URL
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveToolPanel(null)}
                    aria-label="Close insert image panel"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Optional Caption Input */}
                <input
                  type="text"
                  value={inlineCaption}
                  onChange={(e) => setInlineCaption(e.target.value)}
                  placeholder="คำอธิบายใต้ภาพ (Caption) — ไม่บังคับ"
                  className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45"
                />

                {imagePanelTab === 'upload' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={inlineImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleInlineImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => inlineImageInputRef.current?.click()}
                        className="btn-ivory rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>เลือกไฟล์รูปภาพเพื่อแทรก</span>
                      </button>
                      <span className="text-[11px] text-zinc-500">
                        รองรับ JPG, PNG, WebP (≤ 2MB) แทรกตรงตำแหน่งเคอร์เซอร์ทันที
                      </span>
                    </div>

                    {uploadedLibrary.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-white/8">
                        <div className="text-[11px] font-medium text-zinc-400">
                          ภาพที่เคยอัปโหลดไว้ในคลัง ({uploadedLibrary.length}) — คลิกเพื่อแทรกซ้ำ
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1">
                          {uploadedLibrary.map((item) => (
                            <button
                              key={item.token}
                              type="button"
                              onClick={() =>
                                handleInsertGalleryImage({
                                  src: item.token,
                                  label: item.name,
                                })
                              }
                              className="group relative overflow-hidden rounded-xl border border-white/10 hover:border-amber-200/50 bg-zinc-900 text-left transition cursor-pointer"
                            >
                              <img
                                src={item.dataUrl}
                                alt={item.name}
                                className="w-full h-16 object-cover group-hover:scale-105 transition duration-300"
                              />
                              <div className="px-2 py-1 text-[10px] text-zinc-300 truncate bg-zinc-950/90">
                                {item.name}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {imagePanelTab === 'gallery' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {SPACE_GALLERY_IMAGES.map((item) => (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => handleInsertGalleryImage(item)}
                        className="group relative overflow-hidden rounded-xl border border-white/10 hover:border-amber-200/50 bg-zinc-900 text-left transition cursor-pointer"
                      >
                        <img
                          src={item.src}
                          alt={item.label}
                          loading="lazy"
                          className="w-full h-20 object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="px-2 py-1.5 text-[10px] font-medium text-zinc-300 truncate bg-zinc-950/90">
                          {item.label}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {imagePanelTab === 'url' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <Link2 className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={inlineImageUrl}
                        onChange={(e) => setInlineImageUrl(e.target.value)}
                        placeholder="https://example.com/space-image.webp"
                        className="w-full h-10 rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleInsertUrlImage}
                      className="btn-ivory rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      แทรกรูปภาพ
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Insert 3D Lab Panel */}
            {editorMode === 'write' && activeToolPanel === 'lab' && (
              <div className="rounded-2xl border border-amber-200/25 bg-zinc-950/92 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-200" />
                    <span className="text-xs font-semibold text-white">
                      เลือก 3D Interactive Lab ที่ต้องการแทรกในบทความ
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveToolPanel(null)}
                    aria-label="Close insert 3D lab panel"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeLabs.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleInsertLab(preset)}
                      className="text-left rounded-xl border border-white/10 hover:border-amber-200/45 bg-white/4 hover:bg-amber-200/8 p-3.5 space-y-1.5 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {preset.title}
                        </span>
                        <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-amber-200 shrink-0">
                          {preset.category}
                        </span>
                      </div>
                      <p className="text-[11px] font-light text-zinc-400 leading-relaxed">
                        {preset.description}
                      </p>
                      <div className="font-mono text-[10px] text-amber-200/80 pt-0.5">
                        {preset.token}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Textarea OR Live Preview */}
            {editorMode === 'write' ? (
              <textarea
                ref={contentTextareaRef}
                id="article-content"
                rows={14}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value)
                  if (errors.content) setErrors((prev) => ({ ...prev, content: '' }))
                }}
                placeholder="เขียนเนื้อหาบทความที่นี่... กดปุ่ม Insert image หรือ Insert 3D Lab ด้านบนเพื่อแทรกภาพและห้องทดลอง 3 มิติได้ทันที"
                className={`py-3.5 resize-y leading-relaxed ${inputClass(Boolean(errors.content))}`}
              />
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6 min-h-72">
                {renderContentPreview()}
              </div>
            )}

            {errors.content && (
              <p className="text-xs text-rose-300/95">{errors.content}</p>
            )}
          </div>

          {/* Footer Delete Action (Edit Mode Only) */}
          {isEditMode && (
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-medium text-rose-300/90 hover:text-rose-200 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete article</span>
              </button>
            </div>
          )}
        </form>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete article"
        description={`Do you want to delete "${existingArticle?.title}"? การลบนี้ไม่สามารถย้อนกลับได้`}
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  )
}
