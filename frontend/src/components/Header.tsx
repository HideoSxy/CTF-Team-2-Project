import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '../auth/AuthContext'

const outlineBtn =
  'inline-flex items-center justify-center rounded-[10px] border border-line-strong px-6 py-3 text-base font-semibold text-fg transition-colors hover:bg-fg/5 max-sm:px-4'
const primaryBtn =
  'inline-flex items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-base font-semibold text-on-accent transition-[filter] hover:brightness-110 max-sm:px-4'

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const isTopicsPage =
    location.pathname === '/topics' || location.pathname.startsWith('/topics/')
  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register'

  const handleLogout = () => {
    logout()
    setIsMenuOpen(false)
    navigate('/login')
  }

  return (
    <header className="h-[72px] border-b border-line bg-bar">
      <div className="mx-auto flex h-full w-full max-w-[1040px] items-center gap-3 px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg text-xl font-semibold text-fg mr-6">
          <Icon name="shield" size={28} className="text-accent-ink" />
          <span className="max-sm:hidden">CTF Workbench</span>
        </Link>

        {(isAuthenticated || isTopicsPage) && (
          <nav className="flex items-center gap-2 max-md:hidden">
            <Link to="/" className="px-4 py-2 rounded-lg text-base font-medium text-soft hover:text-fg transition-colors">
              Главная
            </Link>
            <Link
              to="/topics"
              aria-current={isTopicsPage ? 'page' : undefined}
              className={`px-4 py-2 rounded-lg text-base font-medium transition-colors ${
                isTopicsPage ? 'bg-accent/10 text-accent-ink' : 'text-soft hover:text-fg'
              }`}
            >
              Темы
            </Link>
            <Link to="/rating" className="px-4 py-2 rounded-lg text-base font-medium text-soft hover:text-fg transition-colors">
              Рейтинг
            </Link>
          </nav>
        )}

        <div className="flex-1" />

        <ThemeToggle />

        {isAuthenticated && user ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              className="flex items-center gap-2 p-1 pr-3 rounded-full bg-inset border border-line hover:bg-fg/5 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-accent text-on-accent flex items-center justify-center font-bold">
                {user.username[0]?.toUpperCase()}
              </div>
              <span className="text-base font-medium text-fg max-sm:hidden">
                {user.username}
              </span>
              <Icon name="chevronDown" size={16} className="text-muted" />
            </button>

            {isMenuOpen && (
              <>
                {/* клик по фону закрывает меню */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-line bg-surface shadow-xl py-1 z-20">
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-base text-fg hover:bg-fg/5 transition-colors"
                  >
                    Профиль
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-base text-fg hover:bg-fg/5 transition-colors"
                  >
                    Настройки
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-base text-danger hover:bg-fg/5 transition-colors"
                  >
                    Выйти
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          !isAuthPage && (
            <>
              <Link to="/login" className={outlineBtn}>
                Войти
              </Link>
              <Link to="/register" className={primaryBtn}>
                Регистрация
              </Link>
            </>
          )
        )}
      </div>
    </header>
  )
}