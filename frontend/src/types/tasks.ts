import type { Difficulty } from './stats'

export interface ChallengeSummary {
  id: string
  topic_id: string
  title: string
  difficulty: Lowercase<Difficulty>
  points: number
}

export interface ChallengeDetail extends ChallengeSummary {
  description_md: string
  files: { id: string; filename: string; size_bytes: number; content_type: string }[]
}

export interface Topic {
  id: string
  category_id: string
  name: string
}

export interface TaskFile {
  name: string
  contentType?: string
  /** Размер в байтах */
  size: number
  url: string
}

export interface Task {
  id: string
  topicId: string
  topicName: string
  title: string
  difficulty: Difficulty
  description: string
  files: TaskFile[]
  hints: string[]
  solved: boolean
  /** Порядковый номер задания в теме и общее число заданий (для «4 / 12») */
  number: number
  total: number
  published?: {
    points: number
    categoryId: string
    previousId?: string
    nextId?: string
  }
}

export interface FlagResult {
  correct: boolean
}
