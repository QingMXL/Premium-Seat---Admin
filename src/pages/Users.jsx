import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { supabase } from '../lib/supabase.js'

export default function Users() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [orderCounts, setOrderCounts] = useState({})

  useEffect(() => {
    async function load() {
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('id, name, phone, level, points, bookings_count, created_at')
        .order('created_at', { ascending: false })

      // Count actual orders per user
      const { data: orders } = await supabase
        .from('orders').select('user_id, status')
      const counts = {}
      ;(orders || []).forEach(o => {
        if (!counts[o.user_id]) counts[o.user_id] = { total: 0, done: 0 }
        counts[o.user_id].total++
        if (o.status === 'done') counts[o.user_id].done++
      })
      setOrderCounts(counts)
      setRows(profiles || [])
      setLoading(false)
    }
    load()
  }, [])

  const filtered = rows.filter(r =>
    !search || r.name?.includes(search) || r.phone?.includes(search) || r.level?.includes(search)
  )

  const LEVEL_CLS = { '金卡会员':'badge-yellow', '银卡会员':'badge-gray', '普通会员':'badge-blue', '—':'badge-gray' }

  return (
    <Layout title="用户管理">
      <div className="filter-bar">
        <div className="search-box">
          <span>🔍</span>
          <input placeholder="搜索姓名 / 手机号 / 会员等级" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="ml-auto text-sm text-muted">共 {filtered.length} 位用户</div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns:'repeat(4,1fr)', marginBottom: 20 }}>
        {[
          ['👥','注册用户',rows.length,'名'],
          ['⭐','金卡会员',rows.filter(r=>r.level==='金卡会员').length,'名'],
          ['📋','累计预订',rows.reduce((s,r)=>s+(orderCounts[r.id]?.total||0),0),'单'],
          ['✅','已完成',rows.reduce((s,r)=>s+(orderCounts[r.id]?.done||0),0),'单'],
        ].map(([icon,label,val,unit]) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{val}</div>
            <div className="stat-sub">{unit}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="empty"><div className="empty-text">加载中…</div></div> : (
            <table>
              <thead>
                <tr><th>姓名</th><th>手机号</th><th>会员等级</th><th>积分</th><th>总预订</th><th>已完成</th><th>注册时间</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7}><div className="empty"><div className="empty-text">暂无用户</div></div></td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td className="td-name">{r.name || '—'}</td>
                    <td className="td-mono">{r.phone || '—'}</td>
                    <td><span className={`badge ${LEVEL_CLS[r.level] || 'badge-gray'}`}>{r.level || '普通'}</span></td>
                    <td><strong style={{ color: 'var(--accent)' }}>{r.points}</strong></td>
                    <td>{orderCounts[r.id]?.total || 0}</td>
                    <td>{orderCounts[r.id]?.done || 0}</td>
                    <td className="text-muted text-sm">{r.created_at?.slice(0,10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  )
}
