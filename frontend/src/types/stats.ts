export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface RatingEntry {
  rank: number
  username: string
  solved: number
}

export interface RatingData {
  top: RatingEntry[]
  me: RatingEntry | null
}

export interface HistoryItem {
  date: string
  time: string
  task: string
  topic: string
  difficulty: Difficulty
}

export interface ProfileData {
  username: string
  memberSince: string
  totalTasks: number
  solved: number
  byDifficulty: Record<Difficulty, { solved: number; total: number }>
  theory: { read: number; total: number }
  topics: { inProgress: number; total: number }
  categories: { name: string; solved: number; total: number }[]
  history: HistoryItem[]
}
