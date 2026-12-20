import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getCategories } from '../../api/topics'
import { Icon } from '../../components/Icon'
import { getCategoryPresentation } from '../../data/catalog'
import type { Category } from '../../types/topics'
import { PageHeading } from './TopicParts'
import { ChallengeList } from './ChallengeList'

function CategoryCard({ category, index, active }: { category: Category; index: number; active: boolean }) {
  const { icon, description } = getCategoryPresentation(category.slug, category.name)

  return <li className="topic-enter group/category only:col-span-full" style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}>
    <Link to={`?category=${category.id}`} aria-current={active ? 'true' : undefined}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg aria-current:border-accent sm:group-only/category:flex-row sm:group-only/category:items-center sm:group-only/category:gap-5">
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-ink transition-colors duration-300 group-hover:bg-accent/20">
        <Icon name={icon} size={26} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-fg">{category.name}</h2>
        {description && <p className="mt-1 text-base leading-relaxed text-muted">{description}</p>}
      </div>
    </Link>
  </li>
}

export function Topics() {
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  const [params] = useSearchParams()
  const selected = categories?.find(c => c.id === params.get('category')) ?? categories?.[0]

  useEffect(() => {
    const controller = new AbortController()
    getCategories(controller.signal)
      .then(data => {
        setCategories(data)
        setError(null)
      })
      .catch(reason => {
        if (controller.signal.aborted) return
        setCategories(null)
        setError(reason instanceof Error ? reason.message : 'Не удалось загрузить категории.')
      })
    return () => controller.abort()
  }, [retry])

  return <div className="mx-auto w-full max-w-[1040px] px-6 py-14 sm:py-12">
    <PageHeading />
    <div role="status" className="mt-8">
      {error && <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="text-base text-danger">{error}</p>
        <button type="button" className="mt-4 rounded-lg border border-accent px-4 py-2 text-base font-semibold text-accent-ink transition-colors hover:bg-accent/10" onClick={() => { setError(null); setRetry(current => current + 1) }}>Повторить</button>
      </div>}
      {!categories && !error && <p className="text-base text-muted">Загрузка тем…</p>}
      {categories?.length === 0 && <p className="rounded-2xl border border-line bg-surface p-6 text-base text-muted">Опубликованных категорий пока нет.</p>}
    </div>
    {categories && categories.length > 0 && <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => <CategoryCard key={category.id} category={category} index={index} active={selected?.id === category.id} />)}
    </ul>}
    {selected && <ChallengeList key={selected.id} category={selected} />}
  </div>
}
