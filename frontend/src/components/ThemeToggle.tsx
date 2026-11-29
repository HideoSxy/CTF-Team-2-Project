import { useTheme } from '../hooks/useTheme'
import { Icon } from './Icon'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const toLight = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={toLight ? 'Включить светлую тему' : 'Включить тёмную тему'}
      className="grid size-11 place-items-center rounded-xl bg-fg/5 text-muted transition-colors hover:bg-fg/10 hover:text-fg"
    >
      <Icon name={toLight ? 'sun' : 'moon'} />
    </button>
  )
}
