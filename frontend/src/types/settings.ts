export type HistoryVisibility = 'public' | 'private'

export interface UserSettings {
  username: string
  email: string
  /** Адрес профиля на GitHub без протокола, например github.com/alexus; null – не привязан */
  github: string | null
  historyVisibility: HistoryVisibility
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
}
