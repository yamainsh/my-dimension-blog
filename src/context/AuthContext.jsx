import { useState } from 'react'
import { AuthContext } from './useAuth'

const USERS_STORAGE_KEY = 'my_dimension_users'
const SESSION_STORAGE_KEY = 'my_dimension_current_user'
const NOTIFICATIONS_STORAGE_KEY = 'my_dimension_notifications'

const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Oreo',
    username: 'oreo',
    email: 'oreo@dimension.blog',
    password: 'password123',
    avatar: '/images/profile/profile-oreo.webp',
    role: 'admin',
    bio: 'นักสำรวจขอบฟ้าเหตุการณ์ นักออกแบบประสบการณ์ดิจิทัล และผู้หลงใหลในดาราศาสตร์ กาลเวลา และสถาปัตยกรรมซอฟต์แวร์ยุคใหม่',
  },
]

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    actor: 'Dr. Elena Vance',
    avatar: '/images/articles/img-black-hole.webp',
    action: 'commented on your article',
    targetTitle: 'Event Horizon: ทฤษฎีการบิดเบือนของเวลาใกล้ขอบฟ้าเหตุการณ์',
    targetPath: '/post/3',
    timeAgo: '12 minutes ago',
    read: false,
  },
  {
    id: 'notif-2',
    actor: 'Kiran Patel',
    avatar: '/images/articles/img-jwst-mirror.webp',
    action: 'liked your article',
    targetTitle: 'กระจกทองคำ 18 แผ่น: วิศวกรรมความละเอียดระดับนาโนเมตรของ James Webb',
    targetPath: '/post/4',
    timeAgo: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-3',
    actor: 'My-Dimension Lab',
    avatar: '/images/articles/img-carina.webp',
    action: 'published a new 3D interactive module in',
    targetTitle: 'Cosmic Cliffs: หน้าผาฝุ่นดาวและจุดกำเนิดของแสงแรก',
    targetPath: '/post/1',
    timeAgo: '1 day ago',
    read: true,
  },
]

const normalizeUser = (user) => ({
  ...user,
  avatar: user.avatar ?? (user.email === 'oreo@dimension.blog' ? '/images/profile/profile-oreo.webp' : ''),
  role: user.role ?? (user.email === 'oreo@dimension.blog' ? 'admin' : 'member'),
  bio:
    user.bio ??
    (user.email === 'oreo@dimension.blog'
      ? 'นักสำรวจขอบฟ้าเหตุการณ์ นักออกแบบประสบการณ์ดิจิทัล และผู้หลงใหลในดาราศาสตร์ กาลเวลา และสถาปัตยกรรมซอฟต์แวร์ยุคใหม่'
      : ''),
})

const loadUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    if (!raw) return DEFAULT_USERS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map(normalizeUser)
      : DEFAULT_USERS
  } catch {
    return DEFAULT_USERS
  }
}

const loadSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? normalizeUser(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

const loadNotifications = () => {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY)
    if (!raw) return DEFAULT_NOTIFICATIONS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_NOTIFICATIONS
  } catch {
    return DEFAULT_NOTIFICATIONS
  }
}

const persist = (key, value) => {
  try {
    if (value === null) {
      localStorage.removeItem(key)
    } else {
      localStorage.setItem(key, JSON.stringify(value))
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers)
  const [currentUser, setCurrentUser] = useState(loadSession)
  const [notifications, setNotifications] = useState(loadNotifications)

  const signUp = ({ name, username, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const normalizedUsername = username.trim().toLowerCase()

    const emailExists = users.some(
      (u) => u.email.toLowerCase() === normalizedEmail,
    )
    if (emailExists) {
      return {
        ok: false,
        field: 'email',
        message: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น',
      }
    }

    const usernameExists = users.some(
      (u) => u.username.toLowerCase() === normalizedUsername,
    )
    if (usernameExists) {
      return {
        ok: false,
        field: 'username',
        message: 'Username นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น',
      }
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      username: username.trim(),
      email: normalizedEmail,
      password,
      avatar: '',
      role: 'member',
    }
    const nextUsers = [...users, newUser]
    setUsers(nextUsers)
    persist(USERS_STORAGE_KEY, nextUsers)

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
      avatar: matched.avatar || '',
      role: matched.role || 'member',
      bio: matched.bio || '',
    }
    setCurrentUser(sessionUser)
    persist(SESSION_STORAGE_KEY, sessionUser)

    return { ok: true, user: sessionUser }
  }

  const logOut = () => {
    setCurrentUser(null)
    persist(SESSION_STORAGE_KEY, null)
  }

  const updateProfile = ({ name, username, avatar, bio }) => {
    if (!currentUser) {
      return { ok: false, field: 'form', message: 'กรุณาเข้าสู่ระบบก่อนแก้ไขข้อมูล' }
    }

    const trimmedName = name.trim()
    const trimmedUsername = username.trim()
    const normalizedUsername = trimmedUsername.toLowerCase()

    const usernameTaken = users.some(
      (u) => u.id !== currentUser.id && u.username.toLowerCase() === normalizedUsername,
    )
    if (usernameTaken) {
      return {
        ok: false,
        field: 'username',
        message: 'Username นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น',
      }
    }

    const nextUsers = users.map((u) =>
      u.id === currentUser.id
        ? {
            ...u,
            name: trimmedName,
            username: trimmedUsername,
            avatar: avatar ?? u.avatar ?? '',
            bio: bio !== undefined ? bio.trim() : u.bio || '',
          }
        : u,
    )

    const updatedSession = {
      ...currentUser,
      name: trimmedName,
      username: trimmedUsername,
      avatar: avatar ?? currentUser.avatar ?? '',
      bio: bio !== undefined ? bio.trim() : currentUser.bio || '',
    }

    setUsers(nextUsers)
    setCurrentUser(updatedSession)
    persist(USERS_STORAGE_KEY, nextUsers)
    persist(SESSION_STORAGE_KEY, updatedSession)

    return { ok: true, user: updatedSession }
  }

  const resetPassword = ({ currentPassword, newPassword }) => {
    if (!currentUser) {
      return { ok: false, field: 'form', message: 'กรุณาเข้าสู่ระบบก่อนเปลี่ยนรหัสผ่าน' }
    }

    const storedUser = users.find((u) => u.id === currentUser.id)
    if (!storedUser) {
      return { ok: false, field: 'form', message: 'ไม่พบข้อมูลบัญชีผู้ใช้งาน' }
    }

    if (storedUser.password !== currentPassword) {
      return {
        ok: false,
        field: 'currentPassword',
        message: 'รหัสผ่านปัจจุบันไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง',
      }
    }

    if (storedUser.password === newPassword) {
      return {
        ok: false,
        field: 'newPassword',
        message: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน',
      }
    }

    const nextUsers = users.map((u) =>
      u.id === currentUser.id ? { ...u, password: newPassword } : u,
    )
    setUsers(nextUsers)
    persist(USERS_STORAGE_KEY, nextUsers)

    const securityNotif = {
      id: `notif-${Date.now()}`,
      actor: 'Security System',
      avatar: '',
      action: 'confirmed your password was updated for',
      targetTitle: `@${currentUser.username}`,
      targetPath: '/member/reset-password',
      timeAgo: 'Just now',
      read: false,
    }
    const nextNotifications = [securityNotif, ...notifications]
    setNotifications(nextNotifications)
    persist(NOTIFICATIONS_STORAGE_KEY, nextNotifications)

    return { ok: true }
  }

  const markNotificationRead = (notificationId) => {
    const next = notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n,
    )
    setNotifications(next)
    persist(NOTIFICATIONS_STORAGE_KEY, next)
  }

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }))
    setNotifications(next)
    persist(NOTIFICATIONS_STORAGE_KEY, next)
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        notifications,
        signUp,
        logIn,
        logOut,
        updateProfile,
        resetPassword,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
