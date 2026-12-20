import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import { HeroDecor } from './HeroDecor'

/**
 * Первый экран. Высота = экран минус шапка (72px) минус 48px: так внизу
 * «выглядывает» верх окна терминала и подсказывает, что страница продолжается.
 */
export function Hero() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="relative flex min-h-[calc(100svh-72px-48px)] flex-col items-center justify-center gap-6 overflow-hidden px-6 py-16 text-center">
      <HeroDecor />
      <h1 className="text-[76px] font-bold leading-[92px] tracking-tight text-fg max-lg:text-6xl max-lg:leading-tight max-sm:text-5xl">CTF Workbench</h1>
      <p className="text-[26px] font-medium leading-snug text-soft max-sm:text-2xl">
        Задачи CTF с обучающими материалами.
        <br />
        <span className="font-semibold text-accent-ink">С нуля до флага.</span>
      </p>
      <p className="max-w-[680px] text-lg leading-7 text-muted">
        Практическая платформа для изучения кибербезопасности: CTF-задания по разнообразным темам, обучение и рейтинг
        участников.
      </p>
      <Link
        to={isAuthenticated ? '/topics' : '/register'}
        className="mt-2 inline-flex items-center justify-center rounded-[10px] bg-accent px-9 py-4 text-lg font-semibold text-on-accent transition-[filter] hover:brightness-110"
      >
        Начать
      </Link>
      {!isAuthenticated && (
        <Link to="/topics" className="font-medium text-accent-ink hover:underline">
          Посмотреть задания
        </Link>
      )}
    </section>
  )
}
