import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import Modal from '../components/Modal.jsx'
import { supabase } from '../lib/supabase.js'

const EMPTY_FORM = { name:'', tag:'', cuisine:'', district:'', city:'上海',
  price:0, address:'', phone:'', hours:'', intro:'', has_room:false, has_parking:false }

export default function Restaurants() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)  // null | 'add' | {edit: row}
  const [form,    setForm]    = useState(EMPTY_FORM)
  const [saving,  setSaving]  = useState(false)

  async function load() {
    const { data } = await supabase
      .from('restaurants')
      .select('id,name,tag,cuisine,district,rating,reviews,price,has_room,can_book')
      .order('rating', { ascending: false })
    setRows(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = rows.filter(r =>
    !search || r.name.includes(search) || r.cuisine?.includes(search) || r.district?.includes(search)
  )

  function openAdd()   { setForm(EMPTY_FORM); setModal('add') }
  function openEdit(r) { setForm({ ...r }); setModal({ edit: r }) }

  async function save() {
    setSaving(true)
    if (modal === 'add') {
      const id = 'r' + Date.now()
      await supabase.from('restaurants').insert({ ...form, id, rating: 0, reviews: 0 })
    } else {
      await supabase.from('restaurants').update(form).eq('id', modal.edit.id)
    }
    setSaving(false); setModal(null); load()
  }

  async function toggleBook(id, cur) {
    await supabase.from('restaurants').update({ can_book: !cur }).eq('id', id)
    load()
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <Layout title="餐厅管理">
      <div className="filter-bar">
        <div className="search-box">
          <span>🔍</span>
          <input placeholder="搜索餐厅名 / 菜系 / 区域" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="ml-auto">
          <button className="btn btn-primary" onClick={openAdd}>+ 新增餐厅</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? <div className="empty"><div className="empty-text">加载中…</div></div> : (
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>餐厅名</th><th>标签</th><th>菜系</th>
                  <th>区域</th><th>评分</th><th>人均</th><th>包间</th><th>状态</th><th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={10}><div className="empty"><div className="empty-text">暂无数据</div></div></td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id}>
                    <td className="td-mono">{r.id}</td>
                    <td className="td-name">{r.name}</td>
                    <td><span className="badge badge-purple">{r.tag}</span></td>
                    <td>{r.cuisine}</td>
                    <td className="text-sm text-muted">{r.district}</td>
                    <td><strong style={{ color: 'var(--warning)' }}>★ {r.rating}</strong></td>
                    <td>¥{r.price}</td>
                    <td>{r.has_room ? <span className="badge badge-blue">有包间</span> : '—'}</td>
                    <td>
                      <span className={`badge ${r.can_book ? 'badge-green' : 'badge-gray'}`}
                        style={{ cursor: 'pointer' }} onClick={() => toggleBook(r.id, r.can_book)}>
                        {r.can_book ? '可预订' : '已关闭'}
                      </span>
                    </td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-sm btn-outline" onClick={() => openEdit(r)}>编辑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <Modal title={modal === 'add' ? '新增餐厅' : '编辑餐厅'}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </>}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">餐厅名</label>
              <input className="form-input" value={form.name} onChange={e => f('name',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">标签</label>
              <input className="form-input" value={form.tag} onChange={e => f('tag',e.target.value)} placeholder="私房菜 / 臻选…" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">菜系</label>
              <input className="form-input" value={form.cuisine} onChange={e => f('cuisine',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">人均（元）</label>
              <input className="form-input" type="number" value={form.price} onChange={e => f('price',+e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">区域</label>
              <input className="form-input" value={form.district} onChange={e => f('district',e.target.value)} placeholder="徐汇区 · 永福路" /></div>
            <div className="form-group"><label className="form-label">城市</label>
              <input className="form-input" value={form.city} onChange={e => f('city',e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">地址</label>
            <input className="form-input" value={form.address} onChange={e => f('address',e.target.value)} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">电话</label>
              <input className="form-input" value={form.phone} onChange={e => f('phone',e.target.value)} /></div>
            <div className="form-group"><label className="form-label">营业时间</label>
              <input className="form-input" value={form.hours} onChange={e => f('hours',e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">简介</label>
            <textarea className="form-textarea" value={form.intro} onChange={e => f('intro',e.target.value)} rows={2} /></div>
          <div className="flex-gap" style={{ gap: 20, marginTop: 4 }}>
            <label className="flex-gap" style={{ cursor:'pointer', gap: 6, fontSize: 13 }}>
              <input type="checkbox" checked={!!form.has_room} onChange={e => f('has_room', e.target.checked)} />
              有包间
            </label>
            <label className="flex-gap" style={{ cursor:'pointer', gap: 6, fontSize: 13 }}>
              <input type="checkbox" checked={!!form.has_parking} onChange={e => f('has_parking', e.target.checked)} />
              有停车
            </label>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
