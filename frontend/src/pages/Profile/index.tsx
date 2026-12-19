import type { ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../../auth/AuthContext'
import { getProfile } from '../../api/stats'
import { useAsync } from '../../hooks/useAsync'
import type { Difficulty } from '../../types/stats'
import { DifficultyDonut } from './DifficultyDonut'
import { GithubIcon, GlobeIcon, HistoryIcon, PencilIcon } from './icons'
import { ProgressBar } from './ProgressBar' 
const pill: Record<Difficulty, string> = {
  Easy: 'bg-accent/15 text-accent',
  Medium: 'bg-amber-400/15 text-amber-500',
  Hard: 'bg-rose-400/15 text-rose-500',
}

function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-6 ${className}`}>
      {title && <h2 className="mb-5 text-lg font-semibold text-fg">{title}</h2>}
      {children}
    </section>
  )
}

export function Profile() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div role="status" className="mx-auto w-full max-w-[1040px] px-6 py-14 text-muted">
        Загрузка…
      </div>
    )
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return <ProfileContent />
}

function ProfileContent() {
  const { data: p, error } = useAsync((signal) => getProfile(signal), [])

  if (!p) {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-6 py-14" role="status">
        {error ? <p className="text-danger">{error}</p> : <p className="text-muted">Загрузка…</p>}
      </div>
    )
  }

  const pct = p.totalTasks ? Math.round((p.solved / p.totalTasks) * 100) : 0
  // В макете категории идут по колонкам: сначала левая, потом правая.
  const half = Math.ceil(p.categories.length / 2)
  const cats = Array.from({ length: half }, (_, i) => [p.categories[i], p.categories[i + half]])
    .flat()
    .filter((c) => c !== undefined)
  const th = 'px-5 py-3 text-left font-medium text-muted'

  return (
    <div className="mx-auto w-full max-w-[1040px] space-y-4 px-6 py-14">
      <h1 className="border-l-4 border-accent pl-4 text-4xl font-bold text-fg">Профиль</h1>
      <p className="!mb-8 pl-5 text-base text-soft">Твоя статистика и прогресс</p>

      <Card className="flex flex-wrap items-center gap-5">
        <div aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-accent text-3xl font-semibold text-black">
          {p.username[0].toUpperCase()}
        </div>
        <div>
          <p className="text-xl font-bold text-fg">{p.username}</p>
          <p className="text-base text-muted">Участник с {p.memberSince}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button type="button" aria-label="GitHub" className="grid size-11 place-items-center rounded-lg bg-inset text-fg">
            <GithubIcon />
          </button>
          <Link to="/settings" className="flex h-11 items-center gap-2 rounded-lg border border-accent px-5 text-base text-accent hover:bg-inset">
            <PencilIcon width={18} height={18} />
            Редактировать
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Решено по сложности">
          <DifficultyDonut data={p.byDifficulty} />
        </Card>
        <Card title="Общий прогресс">
          <p className="text-4xl font-bold text-fg">
            {p.solved} <span className="text-base font-normal text-soft">/ {p.totalTasks} задач решено</span>
          </p>
          <div className="mb-2 mt-4 flex justify-between text-base text-soft">
            <span>Выполнено</span>
            <span>{pct}%</span>
          </div>
          <ProgressBar value={p.solved} max={p.totalTasks} label="Выполнено задач" />
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-base">
            <div className="flex justify-between">
              <dt className="text-soft">Теория прочитана</dt>
              <dd className="font-bold text-fg">{p.theory.read} / {p.theory.total}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-soft">Тем в процессе</dt>
              <dd className="font-bold text-fg">{p.topics.inProgress} / {p.topics.total}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card title="По направлениям">
        <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {cats.map((c) => (
            <li key={c.name} className="grid grid-cols-[8rem_1fr_auto] items-center gap-3 text-base text-fg md:grid-cols-[11rem_1fr_auto]">
              <span>{c.name}</span>
              <ProgressBar value={c.solved} max={c.total} label={c.name} />
              <span className="min-w-14 text-right text-muted">{c.solved} / {c.total}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="overflow-hidden !p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
            <HistoryIcon className="text-accent" />
            История решений
          </h2>
          <span className="flex items-center gap-1.5 text-base text-muted">
            <GlobeIcon width={18} height={18} />
            Видна всем
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-base">
            <caption className="sr-only">История решённых задач</caption>
            <thead>
              <tr>
                <th scope="col" className={th}>Дата</th>
                <th scope="col" className={th}>Время</th>
                <th scope="col" className={th}>Задача</th>
                <th scope="col" className={th}>Тема</th>
                <th scope="col" className={th}>Сложность</th>
              </tr>
            </thead>
            <tbody>
              {p.history.map((r) => (
                <tr key={`${r.date}-${r.time}`} className="border-t border-line">
                  <td className="whitespace-nowrap px-5 py-3 text-muted">{r.date}</td>
                  <td className="px-5 py-3 text-muted">{r.time}</td>
                  <td className="px-5 py-3 font-medium text-fg">{r.task}</td>
                  <td className="px-5 py-3 text-muted">{r.topic}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-md px-2.5 py-0.5 text-base font-semibold ${pill[r.difficulty]}`}>{r.difficulty}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
