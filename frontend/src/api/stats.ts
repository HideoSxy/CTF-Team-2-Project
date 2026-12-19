import type { Difficulty, ProfileData, RatingData, RatingEntry } from '../types/stats'

type ApiDifficulty = 'easy' | 'medium' | 'hard'

interface ProfileDto {
  username: string
  created_at: string
  solved: number
  total_tasks: number
  by_difficulty: Record<ApiDifficulty, { solved: number; total: number }>
  theory: { read: number; total: number }
  topics: { in_progress: number; total: number }
  categories: { name: string; solved: number; total: number }[]
  history: { solved_at: string; task: string; topic: string; difficulty: ApiDifficulty }[]
}

const BAD_FORMAT = 'Формат ответа бэкенда не соответствует API.'
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
const LABEL: Record<ApiDifficulty, Difficulty> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isEntry(value: unknown): value is RatingEntry {
  return (
    isRecord(value) &&
    typeof value.rank === 'number' &&
    typeof value.username === 'string' &&
    typeof value.solved === 'number'
  )
}

// Проверяет основные поля ответа. Глубокие вложенные поля доверяем бэкенду.
function isProfileDto(value: unknown): value is ProfileDto {
  return (
    isRecord(value) &&
    typeof value.username === 'string' &&
    typeof value.created_at === 'string' &&
    typeof value.solved === 'number' &&
    typeof value.total_tasks === 'number' &&
    isRecord(value.by_difficulty) &&
    isRecord(value.theory) &&
    isRecord(value.topics) &&
    Array.isArray(value.categories) &&
    Array.isArray(value.history)
  )
}

interface RequestOptions {
  signal?: AbortSignal
  auth?: boolean
  notFound?: string
}

async function getJson(url: string, { signal, auth = false, notFound }: RequestOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = localStorage.getItem('access_token')
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(url, { headers, signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Не удалось связаться с бэкендом. Проверь, что он запущен на порту 8000.')
  }
  if (response.status === 401) throw new Error('Сессия истекла, войдите снова.')
  if (response.status === 404 && notFound) throw new Error(notFound)
  if (!response.ok) throw new Error(`Не удалось загрузить данные (HTTP ${response.status}).`)
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Бэкенд вернул ответ не в формате JSON.')
  }
  return response.json()
}

const pad = (n: number) => String(n).padStart(2, '0')
const formatDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

// "марта 2026" (месяц в родительном падеже, как в макете)
function formatMemberSince(iso: string): string {
  const parts = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(new Date(iso))
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${pick('month')} ${pick('year')}`
}

// Рейтинг открыт всем. Если пользователь вошёл, бэкенд добавит его место (me).
export async function getRating(signal?: AbortSignal): Promise<RatingData> {
  const data = await getJson('/api/v1/rating', { signal, auth: true })
  if (!isRecord(data) || !Array.isArray(data.top) || !data.top.every(isEntry)) {
    throw new Error(BAD_FORMAT)
  }
  let me: RatingEntry | null = null
  if (data.me !== null) {
    if (!isEntry(data.me)) throw new Error(BAD_FORMAT)
    me = data.me
  }
  return { top: data.top, me }
}

// Профиль текущего пользователя (нужен вход).
export async function getProfile(signal?: AbortSignal): Promise<ProfileData> {
  const data = await getJson('/api/v1/users/me/profile', { signal, auth: true })
  if (!isProfileDto(data)) throw new Error(BAD_FORMAT)

  return {
    username: data.username,
    memberSince: formatMemberSince(data.created_at),
    totalTasks: data.total_tasks,
    solved: data.solved,
    byDifficulty: {
      Easy: data.by_difficulty.easy,
      Medium: data.by_difficulty.medium,
      Hard: data.by_difficulty.hard,
    },
    theory: data.theory,
    topics: { inProgress: data.topics.in_progress, total: data.topics.total },
    categories: data.categories,
    history: data.history.map((h) => {
      const date = new Date(h.solved_at)
      return {
        date: formatDate(date),
        time: formatTime(date),
        task: h.task,
        topic: h.topic,
        difficulty: LABEL[h.difficulty],
      }
    }),
  }
}
