import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import Modal from '../components/Modal.jsx'
import { supabase } from '../lib/supabase.js'

export default function Content() {
  const [contentTab, setContentTab] = useState('themes')

  return (
    <Layout title="内容管理">
      <div className="filter-tabs" style={{ marginBottom: 20 }}>
        {[['themes','主题集合'],['rankings','城市榜单'],['cities','城市列表']].map(([k,l]) => (
          <button key={k} className={`filter-tab ${contentTab===k?'active':''}`}
            onClick={() => setContentTab(k)}>{l}</button>
        ))}
      </div>
      {contentTab === 'themes'   && <ThemesPanel />}
      {contentTab === 'rankings' && <RankingsPanel />}
      {contentTab === 'cities'   && <CitiesPanel />}
    </Layout>
  )
}

// ── Themes ───────────────────────────────────────────────────────
function ThemesPanel() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name:'', description:'', count: 0 })
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('themes').select('*').order('id')
    setRows(data || [])
  }
  useEffect(() => { load() }, [])

  const f = (k,v) => setForm(p => ({ ...p, [k]: v }))

  async function save() {
    setSaving(true)
    if (modal === 'add') {
      await supabase.from('themes').insert({ ...form, id: 't'+Date.now() })
    } else {
      await supabase.from('themes').update(form).eq('id', modal.id)
    }
    setSaving(false); setModal(null); load()
  }

  async function del(id) {
    if (!confirm('确认删除？')) return
    await supabase.from('themes').delete().eq('id', id); load()
  }

  return (
    <>
      <div className="filter-bar">
        <div className="ml-auto">
          <button className="btn btn-primary" onClick={() => { setForm({ name:'', description:'', count: 0 }); setModal('add') }}>
            + 新增主题
          </button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>主题名</th><th>描述</th><th>餐厅数</th><th>操作</th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td className="td-mono">{r.id}</td>
                  <td className="td-name">{r.name}</td>
                  <td className="text-sm text-muted">{r.description}</td>
                  <td><span className="badge badge-blue">{r.count}</span></td>
                  <td><div className="flex-gap">
                    <button className="btn btn-sm btn-outline" onClick={() => { setForm(r); setModal(r) }}>编辑</button>
                    <button className="btn btn-sm btn-danger" onClick={() => del(r.id)}>删除</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <Modal title={modal==='add'?'新增主题':'编辑主题'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?'保存中…':'保存'}</button></>}>
          <div className="form-group"><label className="form-label">主题名</label>
            <input className="form-input" value={form.name} onChange={e=>f('name',e.target.value)} /></div>
          <div className="form-group"><label className="form-label">描述</label>
            <input className="form-input" value={form.description} onChange={e=>f('description',e.target.value)} /></div>
          <div className="form-group"><label className="form-label">餐厅数量</label>
            <input className="form-input" type="number" value={form.count} onChange={e=>f('count',+e.target.value)} /></div>
        </Modal>
      )}
    </>
  )
}

// ── Rankings ─────────────────────────────────────────────────────
function RankingsPanel() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ title:'', description:'' })
  const [saving, setSaving] = useState(false)

  async function load() {
    const { data } = await supabase.from('rankings')
      .select('*, ranking_restaurants(restaurant_id)').order('id')
    setRows(data || [])
  }
  useEffect(() => { load() }, [])

  const f = (k,v) => setForm(p => ({ ...p, [k]: v }))

  async function save() {
    setSaving(true)
    if (modal === 'add') {
      await supabase.from('rankings').insert({ ...form, id: 'rk'+Date.now() })
    } else {
      await supabase.from('rankings').update(form).eq('id', modal.id)
    }
    setSaving(false); setModal(null); load()
  }

  async function del(id) {
    if (!confirm('确认删除？')) return
    await supabase.from('rankings').delete().eq('id', id); load()
  }

  return (
    <>
      <div className="filter-bar">
        <div className="ml-auto">
          <button className="btn btn-primary" onClick={() => { setForm({ title:'', description:'' }); setModal('add') }}>
            + 新增榜单
          </button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>榜单名</th><th>描述</th><th>餐厅数</th><th>操作</th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td className="td-mono">{r.id}</td>
                  <td className="td-name">{r.title}</td>
                  <td className="text-sm text-muted">{r.description}</td>
                  <td><span className="badge badge-purple">{r.ranking_restaurants?.length || 0} 家</span></td>
                  <td><div className="flex-gap">
                    <button className="btn btn-sm btn-outline" onClick={() => { setForm({ title:r.title, description:r.description, id:r.id }); setModal(r) }}>编辑</button>
                    <button className="btn btn-sm btn-danger" onClick={() => del(r.id)}>删除</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <Modal title={modal==='add'?'新增榜单':'编辑榜单'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving?'保存中…':'保存'}</button></>}>
          <div className="form-group"><label className="form-label">榜单名</label>
            <input className="form-input" value={form.title} onChange={e=>f('title',e.target.value)} /></div>
          <div className="form-group"><label className="form-label">描述</label>
            <input className="form-input" value={form.description} onChange={e=>f('description',e.target.value)} /></div>
        </Modal>
      )}
    </>
  )
}

// ── Cities ───────────────────────────────────────────────────────
function CitiesPanel() {
  const [rows, setRows] = useState([])

  async function load() {
    const { data } = await supabase.from('cities').select('*').order('id')
    setRows(data || [])
  }
  useEffect(() => { load() }, [])

  async function toggleHot(id, cur) {
    await supabase.from('cities').update({ is_hot: !cur }).eq('id', id); load()
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">城市列表</div>
        <div className="text-sm text-muted">共 {rows.length} 个城市</div>
      </div>
      <div className="card-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {rows.map(c => (
            <div key={c.id} onClick={() => toggleHot(c.id, c.is_hot)}
              style={{ padding: '6px 16px', borderRadius: 999, cursor: 'pointer',
                background: c.is_hot ? 'var(--accent)' : 'var(--body-bg)',
                color: c.is_hot ? '#fff' : 'var(--text-2)',
                border: `1px solid ${c.is_hot ? 'var(--accent)' : 'var(--border)'}`,
                fontSize: 13, fontWeight: c.is_hot ? 600 : 400 }}>
              {c.name} {c.is_hot ? '🔥' : ''}
            </div>
          ))}
        </div>
        <div className="text-sm text-muted" style={{ marginTop: 12 }}>点击切换热门城市</div>
      </div>
    </div>
  )
}
