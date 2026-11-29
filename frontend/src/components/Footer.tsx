import { Icon, TelegramIcon } from './Icon'

const links = ['Политика конфиденциальности', 'Пользовательское соглашение', 'Контакты']

export function Footer() {
  return (
    <footer className="border-t border-line bg-bar">
      <div className="mx-auto flex w-full max-w-[1040px] items-center justify-between gap-4 px-6 py-5 max-md:flex-col">
        <div className="flex items-center gap-2.5 text-base">
          <Icon name="shield" size={20} className="text-accent-ink" />
          <span className="font-semibold text-fg">CTF Workbench</span>
          <span className="text-muted">© 2026</span>
        </div>
        <nav aria-label="Информация" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {links.map((label) => (
            <a key={label} href="#" className="text-base text-muted transition-colors hover:text-fg">
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#"
          aria-label="Telegram"
          className="grid size-8 place-items-center rounded-lg bg-fg/5 text-muted transition-colors hover:text-fg"
        >
          <TelegramIcon />
        </a>
      </div>
    </footer>
  )
}
