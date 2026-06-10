import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { supabase } from '../lib/supabase.js'

export default function Analytics() {
  const [period, setPeriod] = useState(30)
  const [data,   setData]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const since = new Date()
      since.setDate(since.getDate() - period)
      const sinceStr = since.toISOString().slice(0,10)

      const [
        { data: orders },
        { data: rests },
      ] = await Promise.all([
        supabase.from('orders').select('id,status,booking_date,booking_time,party_size,consumed,restaurant_id')
          .gte('booking_date', sinceStr).order('booking_date'),
        supabase.from('restaurants').select('id,name,rating'),
      ])

      const list = orders || []
      const restList = rests || []

      // Daily trend (last 14 days)
      const days = []
      for (let i = Math.min(period-1,13); i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i)
        const key = d.toISOString().slice(0,10)
        days.push({ key, label: `${d.getMonth()+1}/${d.getDate()}`,
          count: list.filter(o => o.booking_date === key).length })
      }

      // Restaurant comparison
      const restStats = restList.map(r => ({
        name: r.name, rating: r.rating,
        orders: list.filter(o => o.restaurant_id === r.id).length,
        revenue: list.filter(o => o.restaurant_id === r.id && o.status === 'done')
          .reduce((s,o) => s+(o.consumed||0), 0),
      })).sort((a,b) => b.orders - a.orders)

      // Status distribution
      const statusDist = { unpaid:0, pending:0, done:0, cancelled:0 }
      list.forEach(o => { statusDist[o.status] = (statusDist[o.status]||0)+1 })
      const total = list.length || 1

      // Peak times
      const timeCounts = {}
      list.forEach(o => {
        const h = o.booking_time?.slice(0,5)
        if (h) timeCounts[h] = (timeCounts[h]||0) + 1
      })
      const peakTimes = Object.entries(timeCounts)
        .sort((a,b)=>b[1]-a[1]).slice(0,5)

      setData({ days, restStats, statusDist, total, peakTimes, list })
      setLoading(false)
    }
    load()
  }, [period])

  const STATUS_COLOR = { unpaid:'#f59e0b', pending:'#0ea5e9', done:'#10b981', cancelled:'#94a3b8' }
  const STATUS_LABEL = { unpaid:'待支付', pending:'待到店', done:'已完成', cancelled:'已取消' }
  const maxDay = data ? Math.max(...data.days.map(d=>d.count), 1) : 1
  const maxOrders = data ? Math.max(...data.restStats.map(r=>r.orders), 1) : 1

  return (
    <Layout title="平台分析">
      <div className="filter-bar" style={{ marginBottom: 20 }}>
        <span className="text-sm text-muted">统计周期：</span>
        {[7,30,90].map(p => (
          <button key={p} className={`filter-tab ${period===p?'active':''}`}
            onClick={() => setPeriod(p)}>近 {p} 天</button>
        ))}
      </div>

      {loading ? <div className="loading-screen" style={{ height: 300 }}>加载中…</div> : (
        <>
          {/* KPI */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            {[
              ['📋','总预订',data.total,'单'],
              ['✅','已完成',data.statusDist.done,'单'],
              ['💰','累计营收',`¥${(data.list.filter(o=>o.status==='done').reduce((s,o)=>s+(o.consumed||0),0)).toLocaleString()}`, ''],
              ['👤','平均人数',(data.list.reduce((s,o)=>s+(o.party_size||0),0)/(data.total||1)).toFixed(1),'人/桌'],
            ].map(([icon,label,val,unit]) => (
              <div className="stat-card" key={label}>
                <div className="stat-icon">{icon}</div>
                <div className="stat-label">{label}</div>
                <div className="stat-value" style={{ fontSize: 22 }}>{val}</div>
                <div className="stat-sub">{unit}</div>
              </div>
            ))}
          </div>

          <div className="two-col" style={{ marginBottom: 20 }}>
            {/* Daily Trend */}
            <div className="card">
              <div className="card-header"><div className="card-title">预订趋势（近 {Math.min(period,14)} 天）</div></div>
              <div className="card-body">
                <div className="chart-bar-group">
                  {data.days.map(d => (
                    <div className="chart-bar-item" key={d.key}>
                      {d.count > 0 && <div className="chart-bar-val">{d.count}</div>}
                      <div className="chart-bar-fill"
                        style={{ height: `${Math.max((d.count/maxDay)*120, d.count>0?8:2)}px` }} />
                      <div className="chart-bar-label">{d.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Status Distribution */}
            <div className="card">
              <div className="card-header"><div className="card-title">订单状态分布</div></div>
              <div className="card-body">
                <div className="donut-list">
                  {Object.entries(data.statusDist).map(([status, count]) => (
                    <div className="donut-row" key={status}>
                      <div className="donut-dot" style={{ background: STATUS_COLOR[status] }} />
                      <div className="donut-label">{STATUS_LABEL[status]}</div>
                      <div className="donut-val">{count}</div>
                      <div className="donut-pct">{Math.round(count/data.total*100)}%</div>
                    </div>
                  ))}
                </div>
                <div className="divider" />
                {/* Bar visualization */}
                <div style={{ height: 8, borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                  {Object.entries(data.statusDist).map(([status, count]) => (
                    <div key={status} style={{
                      flex: count, background: STATUS_COLOR[status],
                      transition: 'flex 0.4s'
                    }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="two-col">
            {/* Restaurant comparison */}
            <div className="card">
              <div className="card-header"><div className="card-title">各餐厅预订量对比</div></div>
              <div className="card-body">
                {data.restStats.map((r,i) => (
                  <div key={r.name} style={{ marginBottom: 14 }}>
                    <div className="flex-gap" style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-2)', flex: 1 }}>
                        <strong style={{ color: 'var(--text-1)' }}>#{i+1} {r.name}</strong>
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{r.orders} 单</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: 'var(--body-bg)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', background: 'var(--accent)',
                        width: `${Math.max(r.orders/maxOrders*100,4)}%`,
                        borderRadius: 3, transition: 'width 0.4s'
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Peak times */}
            <div className="card">
              <div className="card-header"><div className="card-title">高峰时段 Top 5</div></div>
              <div className="card-body">
                {data.peakTimes.length === 0 ? (
                  <div className="empty" style={{ padding: 20 }}><div className="empty-text">暂无数据</div></div>
                ) : data.peakTimes.map(([time, count], i) => (
                  <div key={time} style={{ marginBottom: 14 }}>
                    <div className="flex-gap" style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)', minWidth: 60 }}>
                        {time}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>#{i+1} · {count} 单</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: 'var(--body-bg)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', background: i===0?'var(--accent)':'var(--border)',
                        width: `${Math.max(count/(data.peakTimes[0]?.[1]||1)*100,4)}%`,
                        borderRadius: 3
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
