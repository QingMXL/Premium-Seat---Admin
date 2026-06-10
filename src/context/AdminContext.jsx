import { createContext, useContext, useEffect, useState } from 'react'
import { AUTH_URL, AUTH_KEY } from '../lib/supabase.js'

const AdminContext = createContext(null)
const STORAGE_KEY = 'admin_session_v1'

export function AdminProvider({ children }) {
  const [admin,   setAdmin]   = useState(null)
  const [loading, setLoading] = useState(true)

  // 恢复本地登录态（sessionStorage，仅当前标签页有效）
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      if (raw) setAdmin(JSON.parse(raw))
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  // 校验管理员凭证。
  // 仅做凭证校验，不在数据客户端建立 Supabase 会话 ——
  // 避免登录后请求被切换为 authenticated 角色而触发 RLS，屏蔽全平台数据。
  async function signIn(email, password) {
    const r = await fetch(`${AUTH_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: AUTH_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!r.ok) {
      const e = await r.json().catch(() => ({}))
      throw new Error(e.error_description || e.msg || '邮箱或密码错误，请重试')
    }
    const data = await r.json()
    const profile = {
      id: data.user?.id,
      email: data.user?.email,
      name: data.user?.user_metadata?.name || '管理员',
    }
    setAdmin(profile)
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(profile)) } catch { /* ignore */ }
  }

  function signOut() {
    setAdmin(null)
    try { sessionStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
  }

  return (
    <AdminContext.Provider value={{ session: admin, admin, loading, signIn, signOut }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be inside AdminProvider')
  return ctx
}
