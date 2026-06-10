import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import { supabase } from '../lib/supabase.js'

export default function Dashboard() {
  const nav = useNavigate()
  const [stats, setStats]   = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().slice(0, 10)

      const [
        { count: totalRests },
        { count: totalUsers },
        { count: todayOrders },
        { count: totalOrders },
        { data: recentOrders },
        { data: revenueData },
      ] = await Promise.all([
        supabase.from('restaurants').select('*', { count: 'exact', head: true }),
        supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('booking_date', today),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('orders')
          .select('id, status, booking_date, booking_time, party_size, restaurants(name)')
          .order('created_at', { ascending: false }).limit(8),
        supabase.from('orders').select('consumed').eq('status', 'done'),
      ])

      const revenue = (revenueData || []).reduce((s, o) => s + (o.consumed || 0), 0)
      setStats({ totalRests, totalUsers, todayOrders, totalOrders, revenue })
      setRecent(recentOrders || [])
      setLoading(false)
    }
    load()
  }, [])

  const STATUS = { unpaid: ['待支付','badge-yellow'], pending: ['待到店','badge-blue'],
                   done: ['已完成','badge-green'],    cancelled: ['已取消','badge-gray'] }

  return (
    <Layout title="总览数据">
      {loading ? <div className="loading-screen">加载中…</div> : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">🍽</div>
              <div className="stat-label">入驻餐厅</div>
              <div className="stat-value">{stats.totalRests}</div>
              <div className="stat-sub">家餐厅</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-label">注册用户</div>
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-sub">名用户</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-label">今日预订</div>
              <div className="stat-value">{stats.todayOrders}</div>
              <div className="stat-sub">共 {stats.totalOrders} 总订单</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-label">累计营收</div>
              <div className="stat-value" style={{ color: 'var(--accent)', fontSize: 22 }}>
                ¥{stats.revenue.toLocaleString()}
              </div>
              <div className="stat-sub">已完成订单合计</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">最新预订</div>
              <button className="btn btn-sm btn-outline" onClick={() => nav('/orders')}>查看全部 →</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>订单号</th>
                    <th>餐厅</th>
                    <th>日期</th>
                    <th>时间</th>
                    <th>人数</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.length === 0 ? (
                    <tr><td colSpan={6}><div className="empty"><div className="empty-text">暂无订单</div></div></td></tr>
                  ) : recent.map(o => {
                    const [label, cls] = STATUS[o.status] || ['—','badge-gray']
                    return (
                      <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => nav('/orders')}>
                        <td className="td-mono">{o.id}</td>
                        <td className="td-name">{o.restaurants?.name || '—'}</td>
                        <td>{o.booking_date}</td>
                        <td>{o.booking_time?.slice(0,5)}</td>
                        <td>{o.party_size} 人</td>
                        <td><span className={`badge ${cls}`}>{label}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
