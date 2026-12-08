import { createContext, useContext, useState } from 'react'

const STORAGE_KEY = 'swiftparcel-demo-auth'
const AuthContext = createContext(null)

function readStoredAuth() {
  const storedAuth = localStorage.getItem(STORAGE_KEY)
  if (!storedAuth) {
    return { customer: null, token: null, role: null }
  }

  const auth = JSON.parse(storedAuth)
  if (
    typeof auth.token === 'string' &&
    auth.token.length > 0 &&
    auth.customer &&
    (auth.role === 'customer' || auth.role === 'agent')
  ) {
    return auth
  }

  localStorage.removeItem(STORAGE_KEY)
  return { customer: null, token: null, role: null }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  function login({ email, role }) {
    const nextAuth = {
      customer: {
        email,
        name: email.split('@')[0] || 'SwiftParcel user'
      },
      token: `demo-token-${Date.now()}`,
      role
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
    setAuth(nextAuth)
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setAuth({ customer: null, token: null, role: null })
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return auth
}
