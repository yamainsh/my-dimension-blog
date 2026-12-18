import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import { HomePage } from './pages/HomePage'
import { ViewPostPage } from './pages/ViewPostPage'
import { SignUpPage } from './pages/SignUpPage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/post/:postId" element={<ViewPostPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/member" element={<Navigate to="/member/profile" replace />} />
          <Route path="/member/profile" element={<ProfilePage />} />
          <Route path="/member/reset-password" element={<ResetPasswordPage />} />
          <Route path="/profile" element={<Navigate to="/member/profile" replace />} />
          <Route
            path="/reset-password"
            element={<Navigate to="/member/reset-password" replace />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toaster position="bottom-right" theme="dark" />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
