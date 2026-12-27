import { buildDemoTask, DEFAULT_DEMO_FLAG, demoFlags, TASKS_TOTAL } from '../data/tasks'
import { topics } from '../data/topics'
import type { ChallengeDetail, ChallengeSummary, FlagResult, Task, Topic } from '../types/tasks'

export const difficultyNames = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const

async function read<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(`/api/v1/${path}`, { signal, headers: { Accept: 'application/json' } })
  if (res.status === 404 || res.status === 422) throw new Error('Тема или задание не найдены.')
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Не удалось загрузить задания. Попробуй ещё раз.')
  }
  return res.json()
}

async function listTasks(topicId: string, signal: AbortSignal) {
  const tasks: ChallengeSummary[] = []
  for (;;) {
    const page = await read<{ items: ChallengeSummary[]; total: number }>(
      `challenges?topic_id=${encodeURIComponent(topicId)}&limit=100&offset=${tasks.length}`, signal,
    )
    tasks.push(...page.items)
    if (tasks.length >= page.total || page.items.length === 0) return tasks
  }
}

export async function getCategoryTasks(categoryId: string, signal: AbortSignal) {
  const groups = await read<Topic[]>(`topics?category_id=${encodeURIComponent(categoryId)}`, signal)
  return Promise.all(groups.map(async topic => ({
    topic, tasks: await listTasks(topic.id, signal),
  })))
}

export async function getTask(topicId: string, taskId: string, signal: AbortSignal): Promise<Task> {
  // Старые ссылки из макета используют название категории и порядковый номер.
  if (/^\d+$/.test(taskId)) return getDemoTask(topicId, taskId)
  const [detail, topic, tasks] = await Promise.all([
    read<ChallengeDetail>(`challenges/${encodeURIComponent(taskId)}`, signal),
    read<Topic>(`topics/${encodeURIComponent(topicId)}`, signal),
    listTasks(topicId, signal),
  ])
  const index = tasks.findIndex(item => item.id === detail.id)
  if (detail.topic_id !== topic.id || index < 0) throw new Error('Задание не найдено в этой теме.')
  return {
    id: detail.id,
    topicId: topic.id,
    topicName: topic.name,
    title: detail.title,
    difficulty: difficultyNames[detail.difficulty],
    description: detail.description_md,
    files: detail.files.map(file => ({
      name: file.filename, size: file.size_bytes, contentType: file.content_type,
      url: `/api/v1/challenges/${detail.id}/files/${file.id}`,
    })),
    hints: [],
    solved: false,
    number: index + 1,
    total: tasks.length,
    published: {
      categoryId: topic.category_id, points: detail.points,
      previousId: tasks[index - 1]?.id, nextId: tasks[index + 1]?.id,
    },
  }
}

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')
const solvedDemo = new Set<string>()

function getDemoTask(topicId: string, taskId: string): Task {
  const topic = topics.find((t) => slug(t.name) === topicId)
  const number = Number(taskId)
  if (!topic || !Number.isInteger(number) || number < 1 || number > TASKS_TOTAL) {
    throw new Error('Задание не найдено')
  }
  const task = buildDemoTask(topicId, topic.name, number)
  return { ...task, solved: solvedDemo.has(`${topicId}/${taskId}`) }
}

export async function submitFlag(topicId: string, taskId: string, flag: string): Promise<FlagResult> {
  const value = flag.trim()

  // Демо-задания (числовой id) проверяются локально: на бэке их нет
  if (/^\d+$/.test(taskId)) {
    const correct = value === (demoFlags[Number(taskId)] ?? DEFAULT_DEMO_FLAG)
    if (correct) solvedDemo.add(`${topicId}/${taskId}`)
    return { correct }
  }

  const token = localStorage.getItem('access_token')
  if (!token) throw new Error('Войди в аккаунт, чтобы отправить флаг.')

  const res = await fetch(`/api/v1/challenges/${encodeURIComponent(taskId)}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ flag: value }),
  })
  if (res.status === 401) throw new Error('Сессия истекла, войди снова.')
  if (res.status === 404) throw new Error('Задание не найдено.')
  if (res.status === 422) throw new Error('Некорректный флаг (не длиннее 512 символов).')
  if (!res.ok) throw new Error('Не удалось отправить флаг. Попробуй позже.')
  return res.json()
}
