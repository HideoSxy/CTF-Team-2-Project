import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Icon } from './Icon'

// Пути страниц. Сами страницы нужно добавить в router.tsx (пока их нет).
const links = [
  { label: 'Контакты', to: '/contacts' },
  { label: 'Политика конфиденциальности', to: '/privacy' },
  { label: 'Согласие на обработку персональных данных', to: '/personal-data-consent' },
  { label: 'Согласие на распространение персональных данных', to: '/dissemination-consent' },
  { label: 'Пользовательское соглашение', to: '/terms' },
]

export function Footer() {
  const ref = useRef<HTMLElement>(null)

  // Сообщаем реальную высоту футера в CSS-переменную --footer-h, чтобы страницы,
  // центрирующие блок по формуле calc(100svh - шапка - футер), не зависели от неё.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const update = () => root.style.setProperty('--footer-h', `${el.offsetHeight}px`)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <footer ref={ref} className="border-t border-line bg-bar">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-6 py-5">
        <div className="flex items-center justify-between gap-4 max-md:flex-col">
          <div className="flex items-center gap-2.5 text-base">
            <Icon name="shield" size={20} className="text-accent-ink" />
            <span className="font-semibold text-fg">CTF Workbench</span>
            <span className="text-muted">© 2026</span>
          </div>
          <a
            href="https://mospolytech.ru/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-base text-muted transition-colors hover:text-fg"
          >
            Московский Политех
          </a>
        </div>
        <nav
          aria-label="Информация"
          className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-line pt-4"
        >
          {links.map(({ label, to }) => (
            <Link key={to} to={to} className="text-base text-muted transition-colors hover:text-fg">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}