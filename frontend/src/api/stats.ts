import { demoProfile, demoRating } from '../data/stats'
import type { ProfileData, RatingData } from '../types/stats'

// Пока бэкенда нет, возвращаем демо-данные.
// Потом заменить тело функции, например:
//   const res = await fetch('/api/rating', { credentials: 'include' })
//   if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`)
//   return (await res.json()) as RatingData

export async function getRating(): Promise<RatingData> {
  return demoRating
}

export async function getProfile(): Promise<ProfileData> {
  return demoProfile
}
