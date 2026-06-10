import { useNavigate, useLocation } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext.jsx'

const NAV = [
  {
    section: '概览',
    items: [
      { path: '/dashboard',   icon: '◉', label: '总览数据' },
    ],
  },
  {
    section: '业务管理',
    items: [
      { path: '/restaurants', icon: '🍽', label: '餐厅管理' },
      { path: '/merchants',   icon: '◈', label: '商家账户' },
      { path: '/orders',      icon: '≡',  label: '全平台订单' },
      { path: '/users',       icon: '☺', label: '用户管理' },
    ],
  },
  {
    section: '内容 & 运营',
    items: [
      { path: '/content',     icon: '✦', label: '内容管理' },
      { path: '/analytics',   icon: '↗', label: '平台分析' },
    ],
  },
]

export default function Layout({ children, title }) {
  const nav = useNavigate()
  const loc = useLocation()
  const { admin, signOut } = useAdmin()

  const initial = (admin?.name || '超')[0]

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">✦</div>
          <div className="sidebar-logo-title">臻选平台管理</div>
          <div className="sidebar-logo-sub">Premium Seat · Admin</div>
        </div>

        {NAV.map(({ section, items }) => (
          <div className="sidebar-section" key={section}>
            <div className="sidebar-section-label">{section}</div>
            {items.map(({ path, icon, label }) => (
              <div
                key={path}
                className={`nav-item ${loc.pathname === path ? 'active' : ''}`}
                onClick={() => nav(path)}
              >
                <span className="icon">{icon}</span>
                {label}
              </div>
            ))}
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="admin-info" onClick={signOut} title="点击退出">
            <div className="admin-avatar">{initial}</div>
            <div>
              <div className="admin-name">{admin?.name || '管理员'}</div>
              <div className="admin-role">超级管理员 · 退出</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-area">
        <header className="top-bar">
          <div className="top-bar-title">{title}</div>
          <div className="top-bar-badge">平台版 v1.0</div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}
