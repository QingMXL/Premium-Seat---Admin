import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('[supabase] 缺少 VITE_SUPABASE_URL 或 VITE_SUPABASE_KEY')
}

// 数据客户端：不持久化用户会话（persistSession: false），
// 始终以 .env 中 key 的角色访问数据库。
// 开发期使用 service_role —— 绕过 RLS，便于管理后台读取全平台数据。
// 生产环境：改用 anon key + 平台管理员登录会话 + is_platform_admin() RLS 策略
//          （执行 supabase-setup/004_platform.sql 后启用）。
export const supabase = createClient(
  SUPABASE_URL ?? 'https://placeholder.supabase.co',
  SUPABASE_KEY ?? 'placeholder',
  { auth: { persistSession: false, autoRefreshToken: false } },
)

export const AUTH_URL = SUPABASE_URL
export const AUTH_KEY = SUPABASE_KEY
