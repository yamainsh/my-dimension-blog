import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FolderKanban, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { useBlogData } from '@/context/useBlogData'
import { showObsidianToast } from '@/lib/obsidianToast'

export function AdminCategoriesPage() {
  const navigate = useNavigate()
  const { categories, articles, deleteCategory } = useBlogData()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryToDelete, setCategoryToDelete] = useState(null)

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, searchQuery])

  const getArticleCount = (categoryName) =>
    articles.filter((a) => a.category === categoryName).length

  const handleConfirmDelete = () => {
    if (!categoryToDelete) return
    deleteCategory(categoryToDelete.id)
    showObsidianToast({
      title: 'Deleted category',
      description: `ลบหมวดหมู่ "${categoryToDelete.name}" เรียบร้อยแล้ว`,
    })
    setCategoryToDelete(null)
  }

  return (
    <AdminLayout
      title="Category management"
      subtitle={`จัดการหมวดหมู่บทความทั้งหมด (${categories.length} หมวดหมู่)`}
      headerActions={
        <Link
          to="/admin/categories/create"
          className="btn-ivory rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create category</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories..."
            className="w-full h-11 rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Categories Table */}
        <div className="luxury-card overflow-hidden">
          <div className="grid grid-cols-[minmax(0,1fr)_120px_96px] gap-4 px-6 py-3.5 border-b border-white/10 text-[11px] font-medium tracking-[0.16em] uppercase text-zinc-500">
            <div>Category</div>
            <div>Articles</div>
            <div className="text-right">Actions</div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-zinc-500">
                <FolderKanban className="w-5 h-5" />
              </div>
              <p className="text-sm text-zinc-400">ไม่พบหมวดหมู่ที่ค้นหา</p>
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="grid grid-cols-[minmax(0,1fr)_120px_96px] gap-4 items-center px-6 py-4 hover:bg-white/3 transition"
                >
                  <div className="text-sm font-medium text-white truncate">
                    {cat.name}
                  </div>
                  <div>
                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
                      {getArticleCount(cat.name)} posts
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/categories/edit/${cat.id}`)}
                      aria-label={`Edit ${cat.name}`}
                      className="w-9 h-9 rounded-xl border border-white/8 hover:border-amber-200/35 hover:bg-amber-200/10 flex items-center justify-center text-zinc-400 hover:text-amber-200 transition cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryToDelete(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="w-9 h-9 rounded-xl border border-white/8 hover:border-rose-400/35 hover:bg-rose-500/10 flex items-center justify-center text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Category Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(categoryToDelete)}
        onOpenChange={(open) => {
          if (!open) setCategoryToDelete(null)
        }}
        title="Delete category"
        description={
          categoryToDelete
            ? `Do you want to delete category "${categoryToDelete.name}"? การลบนี้ไม่สามารถย้อนกลับได้`
            : ''
        }
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  )
}
