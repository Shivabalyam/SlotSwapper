import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { api, loginNext } = useAuth()
  const nav = useNavigate()
  const [name, setName] = useState('Alice')
  const [email, setEmail] = useState('alice@example.com')
  const [password, setPassword] = useState('pass123')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/api/auth/signup', { name, email, password })
      loginNext(data.token, data.user)
      nav('/')
    } catch (e) {
      setError(e?.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '40px auto' }}>
      <h2>Signup</h2>
      <form onSubmit={onSubmit}>
        <div>
          <label>Name</label>
          <input value={name} onChange={e=>setName(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div>
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{ width: '100%' }} />
        </div>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        <button type="submit">Create account</button>
      </form>
      <div style={{ marginTop: 8 }}>
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </div>
  )
}


