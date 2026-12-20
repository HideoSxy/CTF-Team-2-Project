import { Link } from 'react-router'
import { difficultyNames, getCategoryTasks } from '../../api/tasks'
import { Icon } from '../../components/Icon'
import { useAsync } from '../../hooks/useAsync'
import type { Category } from '../../types/topics'

export function ChallengeList({ category }: { category: Category }) {
  const { data, error } = useAsync(signal => getCategoryTasks(category.id, signal), [category.id])

  if (error) return <p role="alert" className="mt-8 text-danger">{error}</p>
  if (!data) return <p role="status" className="mt-8 text-muted">Загрузка заданий…</p>
  const groups = data.filter(group => group.tasks.length)

  return (
    <section className="mt-10 space-y-6" aria-label={`Задания категории ${category.name}`}>
      {!groups.length && <p className="text-muted">В этой категории пока нет опубликованных заданий.</p>}
      {groups.map(({ topic, tasks }) => (
        <div key={topic.id}>
          <h2 className="mb-3 text-xl font-semibold text-fg">{topic.name}</h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {tasks.map(task => (
              <li key={task.id}>
                <Link
                  to={`/topics/${topic.id}/tasks/${task.id}`}
                  className="group flex items-center gap-3 rounded-2xl p-5 transition-colors hover:bg-accent/5 sm:gap-5"
                >
                  <Icon name="flag" className="shrink-0 text-accent-ink" />
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="w-full flex-1 basis-full wrap-anywhere font-semibold text-fg sm:basis-0">{task.title}</span>
                    <span className="rounded-md bg-fg/5 px-2.5 py-1 text-sm text-soft">{difficultyNames[task.difficulty]}</span>
                    <span className="font-medium text-accent-ink">{task.points} баллов</span>
                  </div>
                  <Icon name="chevronRight" className="shrink-0 text-muted group-hover:text-accent-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
