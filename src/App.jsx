import { Navigate, Route, Routes } from 'react-router-dom'
import { useAdmin } from './context/AdminContext.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Restaurants from './pages/Restaurants.jsx'
import Merchants from './pages/Merchants.jsx'
import Orders from './pages/Orders.jsx'
import Users from './pages/Users.jsx'
import Content from './pages/Content.jsx'
import Analytics from './pages/Analytics.jsx'

// 登录守卫：未登录 → /login；已登录但非平台管理员 → 提示无权限
function RequireAdmin({ children }) {
  const { session, admin, loading } = useAdmin()
  if (loading) return <div className="loading-screen">加载中…</div>
  if (!session) return <Navigate to="/login" replace />
  if (!admin) {
    return (
      <div className="loading-screen">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔒</div>
          <div>当前账号不是平台管理员</div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 8 }}>
            请使用 admin@platform.com 登录
          </div>
        </div>
      </div>
    )
  }
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard"   element={<RequireAdmin><Dashboard /></RequireAdmin>} />
      <Route path="/restaurants" element={<RequireAdmin><Restaurants /></RequireAdmin>} />
      <Route path="/merchants"   element={<RequireAdmin><Merchants /></RequireAdmin>} />
      <Route path="/orders"      element={<RequireAdmin><Orders /></RequireAdmin>} />
      <Route path="/users"       element={<RequireAdmin><Users /></RequireAdmin>} />
      <Route path="/content"     element={<RequireAdmin><Content /></RequireAdmin>} />
      <Route path="/analytics"   element={<RequireAdmin><Analytics /></RequireAdmin>} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
