import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdmin } from '../context/AdminContext.jsx'

export default function Login() {
  const { signIn } = useAdmin()
  const nav = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signIn(email, password)
      nav('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || '邮箱或密码错误，请重试')
    } finally { setLoading(false) }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">✦ 平台管理后台</div>
        <div className="login-subtitle">Premium Seat · 运营管理系统</div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">管理员邮箱</label>
            <input className="form-input" type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@platform.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">密码</label>
            <input className="form-input" type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', height: 40, marginTop: 8 }}
            disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px', background: '#f0f9ff',
          borderRadius: 8, fontSize: 12, color: '#64748b' }}>
          <strong>提示</strong><br />
          请使用平台管理员账号登录，账号由系统创建。
        </div>
      </div>
    </div>
  )
}
