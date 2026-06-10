import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import Modal from '../components/Modal.jsx'
import { supabase } from '../lib/supabase.js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SERVICE_KEY  = import.meta.env.VITE_SUPABASE_KEY

export default function Merchants() {
  const [rows,    setRows]    = useState([])
  const [rests,   setRests]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [form,    setForm]    = useState({ email:'', password:'', name:'', restaurant_id:'' })
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')

  async function load() {
    const [{ data: m }, { data: r }] = await Promise.all([
      supabase.from('merchants').select('id, name, restaurant_id, created_at, restaurants(name)'),
      supabase.from('restaurants').select('id, name'),
    ])
    setRows(m || []); setRests(r || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function createMerchant() {
    if (!form.email || !form.password || !form.restaurant_id) {
      setMsg('请填写所有必填项'); return
    }
    setSaving(true); setMsg('')
    try {
      // Create auth user via admin API
      const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password, email_confirm: true }),
      })
      const user = await res.json()
      if (!res.ok) throw new Error(user.msg || '创建用户失败')

      // Insert merchant record
      await supabase.from('merchants').insert({ id: user.id, name: form.name || form.email, restaurant_id: form.restaurant_id })
      setModal(false); setForm({ email:'', password:'', name:'', restaurant_id:'' }); load()
    } catch (e) { setMsg(e.message) }
    finally { setSaving(false) }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <Layout title="商家账户">
      <div className="filter-bar">
        <div className="ml-auto">
          <button className="btn btn-primary" onClick={() => { setModal(true); setMsg('') }}>+ 创建商家账号</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="empty"><div className="empty-text">加载中…</div></div> : (
            <table>
              <thead>
                <tr><th>用户 ID</th><th>商家名称</th><th>关联餐厅</th><th>创建时间</th></tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={4}><div className="empty"><div className="empty-text">暂无商家账户</div></div></td></tr>
                ) : rows.map(r => (
                  <tr key={r.id}>
                    <td className="td-mono" style={{ fontSize: 11 }}>{r.id}</td>
                    <td className="td-name">{r.name}</td>
                    <td>
                      <span className="badge badge-blue">{r.restaurants?.name || r.restaurant_id}</span>
                    </td>
                    <td className="text-muted text-sm">{r.created_at?.slice(0,10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <Modal title="创建商家账号" onClose={() => setModal(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(false)}>取消</button>
            <button className="btn btn-primary" onClick={createMerchant} disabled={saving}>
              {saving ? '创建中…' : '创建'}
            </button>
          </>}>
          {msg && <div className="login-error" style={{ marginBottom: 14 }}>{msg}</div>}
          <div className="form-group">
            <label className="form-label">登录邮箱 *</label>
            <input className="form-input" type="email" value={form.email}
              onChange={e => f('email', e.target.value)} placeholder="merchant@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">初始密码 *</label>
            <input className="form-input" type="password" value={form.password}
              onChange={e => f('password', e.target.value)} placeholder="至少 6 位" />
          </div>
          <div className="form-group">
            <label className="form-label">商家名称</label>
            <input className="form-input" value={form.name}
              onChange={e => f('name', e.target.value)} placeholder="如：雍福会·管理员" />
          </div>
          <div className="form-group">
            <label className="form-label">关联餐厅 *</label>
            <select className="form-select" value={form.restaurant_id}
              onChange={e => f('restaurant_id', e.target.value)}>
              <option value="">— 请选择 —</option>
              {rests.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
