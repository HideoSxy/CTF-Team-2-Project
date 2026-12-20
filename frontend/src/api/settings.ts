import { demoSettings } from '../data/settings'
import type { ChangePasswordData, HistoryVisibility, UserSettings } from '../types/settings'

// Пока бэкенда нет, настройки живут в памяти и теряются при перезагрузке страницы.
// Потом заменить тела функций на fetch (PATCH /api/me, POST /api/me/password, DELETE /api/me и т. д.).

let current: UserSettings = { ...demoSettings }
const DEMO_PASSWORD = 'password123'
const pause = () => new Promise((r) => setTimeout(r, 300))

export async function getSettings(): Promise<UserSettings> {
  return { ...current }
}

export async function updateSettings(patch: Partial<UserSettings>): Promise<UserSettings> {
  await pause()
  current = { ...current, ...patch }
  return { ...current }
}

export async function updateHistoryVisibility(value: HistoryVisibility): Promise<UserSettings> {
  return updateSettings({ historyVisibility: value })
}

/** Бросает Error с текстом для пользователя, если текущий пароль неверный. */
export async function changePassword(data: ChangePasswordData): Promise<void> {
  await pause()
  if (data.currentPassword !== DEMO_PASSWORD) throw new Error('Текущий пароль указан неверно')
}

export async function deleteAccount(): Promise<void> {
  await pause()
}
