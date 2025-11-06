import { createContext, useContext, useEffect, useState } from 'react'
import api, { setToken as applyToken } from '../api.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user')
    return u ? JSON.parse(u) : null
  })

  useEffect(() => { applyToken(token) }, [token])

  function loginNext(t, u) {
    setToken(t); setUser(u)
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
  }
  function logout() {
    setToken(null); setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    applyToken(null)
  }

  return (
    <AuthCtx.Provider value={{ token, user, loginNext, logout, api }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() { return useContext(AuthCtx) }


