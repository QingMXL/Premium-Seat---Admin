import { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { supabase } from '../lib/supabase.js'

const TABS = [
  { key: 'all',       label: '全部' },
  { key: 'unpaid',    label: '待支付' },
  { key: 'pending',   label: '待到店' },
  { key: 'done',      label: '已完成' },
  { key: 'cancelled', label: '已取消' },
]
const STATUS = {
  unpaid:    ['待支付','badge-yellow'],
  pending:   ['待到店','badge-blue'],
  done:      ['已完成','badge-green'],
  cancelled: ['已取消','badge-gray'],
}

export default function Orders() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('all')
  const [search,  setSearch]  = useState('')
  const [dateFilter, setDate] = useState('')

  async function load() {
    setLoading(true)
    // Fetch orders; join restaurants separately
    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)

    if (!orders?.length) { setRows([]); setLoading(false); return }

    // Fetch restaurant names
    const rids = [...new Set(orders.map(o => o.restaurant_id))]
    const { data: rests } = await supabase.from('restaurants').select('id,name').in('id', rids)
    const rMap = Object.fromEntries((rests||[]).map(r => [r.id, r.name]))

    // Fetch user profiles
    const uids = [...new Set(orders.map(o => o.user_id))]
    const { data: profiles } = await supabase.from('user_profiles').select('id,name,phone').in('id', uids)
    const pMap = Object.fromEntries((profiles||[]).map(p => [p.id, p]))

    setRows(orders.map(o => ({
      ...o,
      restName: rMap[o.restaurant_id] || o.restaurant_id,
      customer: pMap[o.user_id] || null,
    })))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    let arr = tab === 'all' ? rows : rows.filter(o => o.status === tab)
    if (dateFilter) arr = arr.filter(o => o.booking_date === dateFilter)
    if (search) arr = arr.filter(o =>
      o.id.includes(search) || o.restName?.includes(search) ||
      o.customer?.name?.includes(search) || o.area?.includes(search)
    )
    return arr
  }, [rows, tab, dateFilter, search])

  const counts = useMemo(() => rows.reduce((m, o) => { m[o.status] = (m[o.status]||0)+1; return m }, {}), [rows])

  async function updateStatus(id, status) {
    await supabase.from('orders').update({ status }).eq('id', id)
    load()
  }

  return (
    <Layout title="全平台订单">
      <div className="filter-bar">
        <div className="filter-tabs">
          {TABS.map(t => (
            <button key={t.key} className={`filter-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}>
              {t.label}
              {t.key !== 'all' && counts[t.key] ? ` (${counts[t.key]})` : ''}
            </button>
          ))}
        </div>
        <div className="search-box" style={{ marginLeft: 8 }}>
          <span>🔍</span>
          <input placeholder="搜索订单号 / 餐厅 / 顾客" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <input className="form-input" type="date" value={dateFilter}
          onChange={e => setDate(e.target.value)}
          style={{ width: 150, marginLeft: 4 }} />
        {dateFilter && <button className="btn btn-sm btn-outline" onClick={() => setDate('')}>清除</button>}
        <div className="ml-auto text-sm text-muted">共 {filtered.length} 条</div>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="empty"><div className="empty-text">加载中…</div></div> : (
            <table>
              <thead>
                <tr>
                  <th>订单号</th><th>餐厅</th><th>顾客</th><th>日期</th>
                  <th>时间</th><th>人数</th><th>区域 / 桌位</th>
                  <th>定金</th><th>消费</th><th>状态</th><th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={11}><div className="empty"><div className="empty-icon">📋</div><div className="empty-text">暂无订单</div></div></td></tr>
                ) : filtered.map(o => {
                  const [label, cls] = STATUS[o.status] || ['—','badge-gray']
                  return (
                    <tr key={o.id}>
                      <td className="td-mono">{o.id}</td>
                      <td className="td-name">{o.restName}</td>
                      <td>
                        <div style={{ fontSize: 13 }}>{o.customer?.name || '—'}</div>
                        <div className="text-muted text-xs">{o.customer?.phone || ''}</div>
                      </td>
                      <td>{o.booking_date}</td>
                      <td>{o.booking_time?.slice(0,5)}</td>
                      <td>{o.party_size} 人</td>
                      <td className="text-sm">{o.area} · {o.table_label}</td>
                      <td>¥{o.deposit}</td>
                      <td>{o.consumed ? `¥${o.consumed}` : '—'}</td>
                      <td><span className={`badge ${cls}`}>{label}</span></td>
                      <td>
                        <div className="flex-gap">
                          {o.status === 'pending' &&
                            <button className="btn btn-sm btn-primary" onClick={() => updateStatus(o.id,'done')}>核销</button>}
                          {(o.status === 'unpaid' || o.status === 'pending') &&
                            <button className="btn btn-sm btn-danger" onClick={() => updateStatus(o.id,'cancelled')}>取消</button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  )
}
