import { useState } from 'react'
import { AuthContext } from './useAuth'

const USERS_STORAGE_KEY = 'my_dimension_users'
const SESSION_STORAGE_KEY = 'my_dimension_current_user'

const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Oreo',
    username: 'oreo',
    email: 'oreo@dimension.blog',
    password: 'password123',
  },
]

const loadUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    if (!raw) return DEFAULT_USERS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_USERS
  } catch {
    return DEFAULT_USERS
  }
}

const loadSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers)
  const [currentUser, setCurrentUser] = useState(loadSession)

  const signUp = ({ name, username, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const normalizedUsername = username.trim().toLowerCase()

    const emailExists = users.some(
      (u) => u.email.toLowerCase() === normalizedEmail,
    )
    if (emailExists) {
      return { ok: false, field: 'email', message: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น' }
    }

    const usernameExists = users.some(
      (u) => u.username.toLowerCase() === normalizedUsername,
    )
    if (usernameExists) {
      return { ok: false, field: 'username', message: 'Username นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น' }
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      username: username.trim(),
      email: normalizedEmail,
      password,
    }
    const nextUsers = [...users, newUser]
    setUsers(nextUsers)
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers))
    } catch {
      // Ignore storage quota errors
    }

    return { ok: true, user: newUser }
  }

  const logIn = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail)

    if (!matched) {
      return {
        ok: false,
        field: 'email',
        message: 'ไม่พบบัญชีผู้ใช้งานนี้ในระบบ',
      }
    }

    if (matched.password !== password) {
      return {
        ok: false,
        field: 'password',
        message: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง',
      }
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      username: matched.username,
      email: matched.email,
    }
    setCurrentUser(sessionUser)
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser))
    } catch {
      // Ignore storage quota errors
    }

    return { ok: true, user: sessionUser }
  }

  const logOut = () => {
    setCurrentUser(null)
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, signUp, logIn, logOut }}>
      {children}
    </AuthContext.Provider>
  )
}
