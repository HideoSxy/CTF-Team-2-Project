import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type AuthValue = {
  isAuthenticated: boolean
  /** Отметить пользователя как вошедшего (вызывается после успешного ответа сервера) */
  login: () => void
  /** Выйти из аккаунта */
  logout: () => void
}

const STORAGE_KEY = 'auth'

const AuthContext = createContext<AuthValue | null>(null)

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Состояние авторизации. Пока бэкенда нет, оно хранится в localStorage (ключ `auth`).
 * Когда появится бэкенд, меняется только внутренность этого файла: начальное значение будет приходить с сервера.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(readStored)

  const login = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* localStorage может быть недоступен – состояние живёт до перезагрузки страницы */
    }
    setIsAuthenticated(true)
  }, [])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* см. выше */
    }
    setIsAuthenticated(false)
  }, [])

  const value = useMemo(() => ({ isAuthenticated, login, logout }), [isAuthenticated, login, logout])

  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth нужно вызывать внутри <AuthProvider>')
  return ctx
}
