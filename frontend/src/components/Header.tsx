import { Link } from 'react-router'
import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'

const outlineBtn =
  'inline-flex items-center justify-center rounded-[10px] border border-line-strong px-6 py-3 text-base font-semibold text-fg transition-colors hover:bg-fg/5 max-sm:px-4'
const primaryBtn =
  'inline-flex items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-base font-semibold text-on-accent transition-[filter] hover:brightness-110 max-sm:px-4'

export function Header() {
  return (
    <header className="h-[72px] border-b border-line bg-bar">
      <div className="mx-auto flex h-full w-full max-w-[1040px] items-center gap-3 px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg text-xl font-semibold text-fg">
          <Icon name="shield" size={28} className="text-accent-ink" />
          <span className="max-sm:hidden">CTF Workbench</span>
        </Link>
        <div className="flex-1" />
        <ThemeToggle />
        <Link to="/login" className={outlineBtn}>
          Войти
        </Link>
        <Link to="/register" className={primaryBtn}>
          Регистрация
        </Link>
      </div>
    </header>
  )
}
