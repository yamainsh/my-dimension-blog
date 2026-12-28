import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import { BlogDataProvider } from './context/BlogDataContext'
import { HomePage } from './pages/HomePage'
import { ViewPostPage } from './pages/ViewPostPage'
import { SignUpPage } from './pages/SignUpPage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage'
import { AdminArticleFormPage } from './pages/admin/AdminArticleFormPage'
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage'
import { AdminCategoryFormPage } from './pages/admin/AdminCategoryFormPage'
import { AdminMediaLabPage } from './pages/admin/AdminMediaLabPage'
import { AdminProfilePage } from './pages/admin/AdminProfilePage'
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage'
import { AdminResetPasswordPage } from './pages/admin/AdminResetPasswordPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <AuthProvider>
      <BlogDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/post/:postId" element={<ViewPostPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Member Management Routes */}
            <Route path="/member" element={<Navigate to="/member/profile" replace />} />
            <Route path="/member/profile" element={<ProfilePage />} />
            <Route path="/member/reset-password" element={<ResetPasswordPage />} />
            <Route path="/profile" element={<Navigate to="/member/profile" replace />} />
            <Route
              path="/reset-password"
              element={<Navigate to="/member/reset-password" replace />}
            />

            {/* Admin Panel Routes */}
            <Route path="/admin" element={<Navigate to="/admin/articles" replace />} />
            <Route path="/admin/articles" element={<AdminArticlesPage />} />
            <Route path="/admin/articles/create" element={<AdminArticleFormPage />} />
            <Route
              path="/admin/articles/edit/:articleId"
              element={<AdminArticleFormPage />}
            />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route
              path="/admin/categories/create"
              element={<AdminCategoryFormPage />}
            />
            <Route
              path="/admin/categories/edit/:categoryId"
              element={<AdminCategoryFormPage />}
            />
            <Route path="/admin/media" element={<AdminMediaLabPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />
            <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
            <Route
              path="/admin/reset-password"
              element={<AdminResetPasswordPage />}
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Toaster position="bottom-right" theme="dark" />
        </BrowserRouter>
      </BlogDataProvider>
    </AuthProvider>
  )
}

export default App
