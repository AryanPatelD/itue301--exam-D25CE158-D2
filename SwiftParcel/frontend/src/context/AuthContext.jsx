import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react'
import api from '../services/api.js'

const STORAGE_KEY = 'swiftparcel-auth'
const LEGACY_STORAGE_KEY = 'swiftparcel-demo-auth'
const AuthContext = createContext(null)

function readStoredAuth() {
  localStorage.removeItem(LEGACY_STORAGE_KEY)
  const storedAuth = localStorage.getItem(STORAGE_KEY)
  if (!storedAuth) {
    return { customer: null, token: null, role: null }
  }

  let auth
  try {
    auth = JSON.parse(storedAuth)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return { customer: null, token: null, role: null }
  }

  if (
    typeof auth?.token === 'string' &&
    auth.token.length > 0 &&
    auth.customer &&
    typeof auth.customer === 'object' &&
    !Array.isArray(auth.customer) &&
    typeof auth.customer.role === 'string' &&
    auth.customer.role.length > 0
  ) {
    return {
      customer: auth.customer,
      token: auth.token,
      role: auth.customer.role
    }
  }

  localStorage.removeItem(STORAGE_KEY)
  return { customer: null, token: null, role: null }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/api/v1/auth/login', {
      email: email.trim(),
      password
    })
    const loginData = response.data?.data

    if (
      response.data?.success !== true ||
      typeof loginData?.token !== 'string' ||
      !loginData.token ||
      !loginData.customer ||
      typeof loginData.customer !== 'object' ||
      Array.isArray(loginData.customer) ||
      typeof loginData.customer.role !== 'string'
    ) {
      throw new Error('The server returned an invalid login response.')
    }

    const nextAuth = {
      customer: loginData.customer,
      token: loginData.token,
      role: loginData.customer.role
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
    setAuth(nextAuth)
    return nextAuth
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setAuth({ customer: null, token: null, role: null })
  }, [])

  const value = useMemo(
    () => ({ ...auth, login, logout }),
    [auth, login, logout]
  )

  return (
    <AuthContext.Provider value={value}>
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
