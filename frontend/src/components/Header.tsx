import { Link, useLocation } from 'react-router'
import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'

// Пример: пока захардкодим "залогинен", чтобы вы могли посмотреть, как это выглядит
// В будущем это будет браться из контекста авторизации (AuthContext)
const isAuthenticated = false; 

const outlineBtn =
  'inline-flex items-center justify-center rounded-[10px] border border-line-strong px-6 py-3 text-base font-semibold text-fg transition-colors hover:bg-fg/5 max-sm:px-4'
const primaryBtn =
  'inline-flex items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-base font-semibold text-on-accent transition-[filter] hover:brightness-110 max-sm:px-4'


export function Header() {
  const location = useLocation()
  
  // Проверяем, страница авторизации или нет
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'

  return (
    <header className="h-[72px] border-b border-line bg-bar">
      <div className="mx-auto flex h-full w-full max-w-[1040px] items-center gap-3 px-6">
        
        {/* 1. Логотип (всегда) */}
        <Link to="/" className="flex items-center gap-2.5 rounded-lg text-xl font-semibold text-fg mr-6">
          <Icon name="shield" size={28} className="text-accent-ink" />
          <span className="max-sm:hidden">CTF Workbench</span>
        </Link>

        {/* 2. Навигация (только если залогинен) */}
        {isAuthenticated && (
          <nav className="flex items-center gap-2 max-md:hidden">
            <Link to="/" className="px-4 py-2 rounded-lg text-base font-medium text-soft hover:text-fg transition-colors">
              Главная
            </Link>
            <Link to="/topics" className="px-4 py-2 rounded-lg text-base font-medium bg-accent/10 text-accent-ink transition-colors">
              Темы
            </Link>
            <Link to="/rating" className="px-4 py-2 rounded-lg text-base font-medium text-soft hover:text-fg transition-colors">
              Рейтинг
            </Link>
          </nav>
        )}

        <div className="flex-1" />

        {/* 3. Кнопка темы (всегда) */}
        <ThemeToggle />

        {/* 4. Правая часть (Зависит от статуса) */}
        {isAuthenticated ? (
          // Если залогинен: Профиль
          <button className="flex items-center gap-2 p-1 pr-3 rounded-full bg-inset border border-line hover:bg-fg/5 transition-colors">
            <div className="w-8 h-8 rounded-full bg-accent text-on-accent flex items-center justify-center font-bold">
              A
            </div>
            <span className="text-base font-medium text-fg max-sm:hidden">alexus</span>
            <Icon name="chevron-down" size={16} className="text-muted" />
          </button>
        ) : (
          // Если НЕ залогинен и НЕ на странице авторизации: Кнопки Войти/Регистрация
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