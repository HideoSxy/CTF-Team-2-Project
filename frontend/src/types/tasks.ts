import type { Difficulty } from './stats'

export interface TaskFile {
  name: string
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
}

export interface FlagResult {
  correct: boolean
}
