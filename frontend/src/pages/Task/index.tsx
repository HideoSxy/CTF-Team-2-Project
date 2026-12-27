import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { ArrowLeft, ArrowRight, Check, Circle, Download, Eye, EyeOff, File, FileText, Flag, Lightbulb, Send } from 'lucide-react'
import { getTask, submitFlag } from '../../api/tasks'
import { useAsync } from '../../hooks/useAsync'
import type { Difficulty } from '../../types/stats'
import type { Task as TaskData, TaskFile } from '../../types/tasks'

const pill: Record<Difficulty, string> = {
  Easy: 'bg-accent/15 text-accent-ink',
  Medium: 'bg-amber-400/15 text-amber-500',
  Hard: 'bg-rose-400/15 text-rose-500',
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
        <span className="text-accent-ink">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function FileRow({ file }: { file: TaskFile }) {
  const preview = file.contentType === 'image/png' || file.contentType === 'image/jpeg'
  return (
    <li className="overflow-hidden rounded-xl border border-line bg-inset">
      {preview && <img src={file.url} alt={`Вложение задания — ${file.name}`} className="max-h-96 w-full object-contain" />}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <File size={18} className="shrink-0 text-muted" aria-hidden="true" />
        <span className="min-w-16 flex-1 truncate text-base text-fg">{file.name}</span>
        <span className="text-base text-muted">{formatSize(file.size)}</span>
        <a
          href={file.url}
          download={file.name}
          aria-label={`Скачать ${file.name}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-accent px-3 py-1.5 text-base text-accent-ink transition-colors hover:bg-accent/10"
        >
          <Download size={16} aria-hidden="true" />
          Скачать
        </a>
      </div>
    </li>
  )
}

function Hints({ hints }: { hints: string[] }) {
  // Первая подсказка открыта сразу, остальные – по нажатию (как в макете).
  const [opened, setOpened] = useState<Set<number>>(() => new Set([0]))
  const open = (i: number) => setOpened((s) => new Set(s).add(i))

  return (
    <ol className="space-y-3">
      {hints.map((hint, i) => (
        <li key={i} className="flex items-start gap-3 text-base">
          <span className="w-5 shrink-0 pt-0.5 text-muted">{i + 1}</span>
          {opened.has(i) ? (
            <p className="flex items-start gap-2 text-soft">
              <EyeOff size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
              {hint}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => open(i)}
              className="inline-flex items-center gap-2 rounded-md text-accent-ink hover:underline"
            >
              <Eye size={18} aria-hidden="true" />
              Показать подсказку
              <span className="sr-only"> {i + 1}</span>
            </button>
          )}
        </li>
      ))}
    </ol>
  )
}

type FlagForm = { flag: string }

function FlagAnswer({ task }: { task: TaskData }) {
  const [solved, setSolved] = useState(task.solved)
  const [wrong, setWrong] = useState(0) // счётчик неверных попыток: меняет key и перезапускает «тряску»
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FlagForm>()

  const onSubmit = async ({ flag }: FlagForm) => {
    setServerError(null)
    try {
      const res = await submitFlag(task.topicId, task.id, flag)
      if (res.correct) setSolved(true)
      else setWrong((n) => n + 1)
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Не удалось отправить флаг. Попробуйте позже.')
    }
  }

  const message = errors.flag?.message ?? serverError ?? (wrong > 0 && !solved ? 'Неверный флаг, попробуй ещё' : null)

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-fg">
        <Flag size={20} className="text-accent-ink" aria-hidden="true" />
        Ответ
      </h2>

      {solved ? (
        <p role="status" className="flex items-center gap-2 text-base font-medium text-accent-ink">
          <Check size={20} aria-hidden="true" />
          Задание выполнено. Флаг принят!
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-wrap items-start gap-3">
          <div className="min-w-60 flex-1">
            <label htmlFor="flag" className="sr-only">
              Флаг
            </label>
            <div key={wrong} className={`relative ${wrong > 0 ? 'animate-shake' : ''}`}>
              <Flag size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="flag"
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="flag{...}"
                aria-invalid={message ? true : undefined}
                className="w-full rounded-lg border border-field bg-inset py-3 pl-10 pr-4 font-mono text-base text-fg placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent aria-[invalid=true]:border-danger"
                {...register('flag', {
                  required: 'Введите флаг',
                  pattern: { value: /^flag\{.+\}$/, message: 'Флаг должен быть в формате flag{...}' },
                })}
              />
            </div>
            <p role="status" className="mt-1.5 min-h-6 text-base text-danger">
              {message}
            </p>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-on-accent transition-[filter] hover:brightness-110 disabled:opacity-50"
          >
            <Send size={18} aria-hidden="true" />
            {isSubmitting ? 'Проверка…' : 'Отправить'}
          </button>
        </form>
      )}
    </section>
  )
}

function NavButton({ to, label, children }: { to: string | null; label: string; children: ReactNode }) {
  const cls = 'grid size-10 place-items-center rounded-lg border border-line-strong text-fg'
  if (!to) {
    return (
      <span aria-label={label} aria-disabled="true" className={`${cls} opacity-40`}>
        {children}
      </span>
    )
  }
  return (
    <Link to={to} aria-label={label} className={`${cls} transition-colors hover:bg-fg/5`}>
      {children}
    </Link>
  )
}

function TaskView({ task }: { task: TaskData }) {
  const base = `/topics/${task.topicId}/tasks`
  const prev = task.number > 1 ? `${base}/${task.published?.previousId ?? task.number - 1}` : null
  const next = task.number < task.total ? `${base}/${task.published?.nextId ?? task.number + 1}` : null

  return (
    <div className="mx-auto w-full max-w-[1040px] space-y-4 px-6 py-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Навигация" className="flex flex-wrap items-center gap-2 text-base text-muted">
          <Link to="/topics" className="hover:text-fg">Темы</Link>
          <span aria-hidden="true">/</span>
          {task.published
            ? <Link to={`/topics?category=${task.published.categoryId}`} className="hover:text-fg">{task.topicName}</Link>
            : <span>{task.topicName}</span>}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-fg">{task.title}</span>
        </nav>
        {task.total > 1 && <div className="flex items-center gap-2">
          <NavButton to={prev} label="Предыдущее задание"><ArrowLeft size={18} /></NavButton>
          <span className="text-base text-soft" aria-label={`Задание ${task.number} из ${task.total}`}>
            {task.number} / {task.total}
          </span>
          <NavButton to={next} label="Следующее задание"><ArrowRight size={18} /></NavButton>
        </div>}
      </div>

      <h1 className="border-l-4 border-accent pl-4 text-4xl font-bold text-fg">{task.title}</h1>
      <div className="flex flex-wrap items-center gap-3 pl-5">
        <span className={`rounded-md px-2.5 py-0.5 text-base font-semibold ${pill[task.difficulty]}`}>{task.difficulty}</span>
        <span className="rounded-md bg-fg/10 px-2.5 py-0.5 text-base text-soft">{task.topicName}</span>
        {task.published ? (
          <span className="font-semibold text-accent-ink">{task.published.points} баллов</span>
        ) : (
          <span className={`inline-flex items-center gap-1.5 text-base ${task.solved ? 'text-accent-ink' : 'text-muted'}`}>
            {task.solved ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
            {task.solved ? 'Выполнено' : 'Не выполнено'}
          </span>
        )}
      </div>

      <div className={`grid min-w-0 items-start gap-8 rounded-2xl border border-line bg-surface p-5 sm:p-7 ${
        task.files.length > 0 ? 'md:grid-cols-2' : ''
      }`}>
        <Section icon={<FileText size={20} aria-hidden="true" />} title="Описание">
          <p className="whitespace-pre-wrap wrap-anywhere text-base leading-relaxed text-soft">{task.description}</p>
        </Section>

        {task.files.length > 0 && (
          <div className="min-w-0">
            <Section icon={<File size={20} aria-hidden="true" />} title="Файлы">
              <ul className="space-y-2">
                {task.files.map((f) => (
                  <FileRow key={f.name} file={f} />
                ))}
              </ul>
            </Section>
          </div>
        )}

        {task.hints.length > 0 && (
          <div className="col-span-full border-t border-line pt-6">
            <Section icon={<Lightbulb size={20} aria-hidden="true" />} title="Подсказки">
              <Hints hints={task.hints} />
            </Section>
          </div>
        )}
      </div>

      <FlagAnswer task={task} />

      {task.published && (
        <Link to={`/topics?category=${task.published.categoryId}`} className="inline-flex items-center gap-2 text-accent-ink hover:underline">
          <ArrowLeft size={18} aria-hidden="true" /> К заданиям
        </Link>
      )}
    </div>
  )
}

export function Task() {
  const { topicId = '', taskId = '' } = useParams()
  const { data, error } = useAsync(signal => getTask(topicId, taskId, signal), [topicId, taskId])

  if (!data) {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-6 py-14" role="status">
        {error ? <p className="text-danger">{error}</p> : <p className="text-muted">Загрузка…</p>}
      </div>
    )
  }
  // key: при переходе к другому заданию подсказки и поле флага сбрасываются
  return <TaskView key={`${data.topicId}/${data.id}`} task={data} />
}
