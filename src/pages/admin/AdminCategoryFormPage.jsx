import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { useBlogData } from '@/context/useBlogData'
import { showObsidianToast } from '@/lib/obsidianToast'

export function AdminCategoryFormPage() {
  const { categoryId } = useParams()
  const isEditMode = Boolean(categoryId)
  const navigate = useNavigate()
  const { categories, createCategory, updateCategory } = useBlogData()

  const existingCategory = isEditMode
    ? categories.find((c) => Number(c.id) === Number(categoryId))
    : null

  const [name, setName] = useState(existingCategory?.name || '')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event?.preventDefault()
    setError('')

    const result = isEditMode
      ? updateCategory(categoryId, name)
      : createCategory(name)

    if (!result.ok) {
      setError(result.message)
      showObsidianToast({
        title: isEditMode ? 'Update category failed' : 'Create category failed',
        description: result.message,
        variant: 'error',
      })
      return
    }

    showObsidianToast({
      title: isEditMode ? 'Updated category' : 'Create category',
      description: isEditMode
        ? `แก้ไขหมวดหมู่เป็น "${result.category.name}" เรียบร้อยแล้ว`
        : `สร้างหมวดหมู่ "${result.category.name}" เรียบร้อยแล้ว`,
    })
    navigate('/admin/categories')
  }

  if (isEditMode && !existingCategory) {
    return (
      <AdminLayout title="Edit category">
        <div className="luxury-card p-10 text-center space-y-4">
          <p className="text-sm text-zinc-400">ไม่พบหมวดหมู่ที่ต้องการแก้ไข</p>
          <Link
            to="/admin/categories"
            className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Category management</span>
          </Link>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout
      title={isEditMode ? 'Edit category' : 'Create category'}
      subtitle={
        isEditMode
          ? 'แก้ไขชื่อหมวดหมู่บทความ (บทความในหมวดนี้จะอัปเดตชื่อตามอัตโนมัติ)'
          : 'เพิ่มหมวดหมู่ใหม่สำหรับจัดกลุ่มบทความในบล็อก'
      }
      headerActions={
        <button
          type="button"
          onClick={handleSubmit}
          className="btn-ivory rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
        >
          Save
        </button>
      }
    >
      <div className="space-y-6">
        <Link
          to="/admin/categories"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-amber-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Category management</span>
        </Link>

        <form onSubmit={handleSubmit} noValidate className="luxury-card p-6 sm:p-8 max-w-xl space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="category-name"
              className="block text-xs font-medium text-zinc-300"
            >
              Category name
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Astrophysics, Quantum Computing..."
              autoFocus
              className={`w-full h-11 rounded-xl border bg-white/5 backdrop-blur-xl px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none transition ${
                error
                  ? 'border-rose-400/60 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                  : 'border-white/10 focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25'
              }`}
            />
            {error && <p className="text-xs text-rose-300/95">{error}</p>}
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
