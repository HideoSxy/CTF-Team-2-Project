import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Globe, Lock, Trash2, User } from 'lucide-react'
import { deleteAccount, getSettings, updateHistoryVisibility, updateSettings } from '../../api/settings'
import { useAuth } from '../../auth/AuthContext'
import type { HistoryVisibility, UserSettings } from '../../types/settings'
import { GithubIcon } from '../Profile/icons'
import { EditableRow } from './EditableRow'
import { PasswordForm } from './PasswordForm'

function VisibilityRow({ value, onChange }: { value: HistoryVisibility; onChange: (v: HistoryVisibility) => Promise<void> }) {
  const [error, setError] = useState<string | null>(null)
  const options: { id: HistoryVisibility; label: string; icon: typeof Globe }[] = [
    { id: 'public', label: 'Публичная', icon: Globe },
    { id: 'private', label: 'Приватная', icon: Lock },
  ]
  const pick = async (v: HistoryVisibility) => {
    if (v === value) return
    setError(null)
    try {
      await onChange(v)
    } catch {
      setError('Не удалось сохранить. Попробуйте позже.')
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
      <div>
        <p id="visibility-label" className="text-base text-muted">Видимость истории решений</p>
        <p className="text-base font-medium text-fg">{value === 'public' ? 'Публичная' : 'Приватная'}</p>
        <p role="status" className="text-base text-danger empty:hidden">{error}</p>
      </div>
      <div role="group" aria-labelledby="visibility-label" className="flex gap-1 rounded-lg bg-inset p-1">
        {options.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => pick(id)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-base transition-colors ${
              value === id ? 'border border-accent bg-accent/15 text-accent-ink' : 'border border-transparent text-soft hover:text-fg'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function DeleteAccount() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      await deleteAccount()
      logout()
      navigate('/')
    } catch {
      setError('Не удалось удалить аккаунт. Попробуйте позже.')
      setBusy(false)
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-danger/40 bg-danger/10 p-6">
      <div className="max-w-md">
        <h2 className="text-lg font-semibold text-danger">Удалить аккаунт</h2>
        <p className="text-base text-soft">Аккаунт, прогресс и достижения будут удалены без возможности восстановления.</p>
        <p role="status" className="text-base text-danger empty:hidden">{error}</p>
      </div>
      {confirming ? (
        <div className="flex items-center gap-2">
          <button type="button" onClick={confirm} disabled={busy} className="rounded-lg bg-danger px-4 py-2 text-base font-semibold text-white hover:brightness-110 disabled:opacity-50">
            {busy ? 'Удаление…' : 'Да, удалить'}
          </button>
          <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="rounded-lg border border-line-strong px-4 py-2 text-base text-soft hover:bg-fg/5">
            Отмена
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-2 rounded-lg border border-danger px-4 py-2 text-base text-danger transition-colors hover:bg-danger/10">
          <Trash2 size={18} aria-hidden="true" />
          Удалить аккаунт
        </button>
      )}
    </section>
  )
}

export function Settings() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getSettings()
      .then((s) => alive && setSettings({ ...s, username: user?.username ?? s.username, email: user?.email ?? s.email }))
      .catch(() => alive && setError('Не удалось загрузить настройки. Попробуйте позже.'))
    return () => {
      alive = false
    }
  }, [user])

  if (!settings) {
    return (
      <div className="mx-auto w-full max-w-[1040px] px-6 py-14" role="status">
        {error ? <p className="text-danger">{error}</p> : <p className="text-muted">Загрузка…</p>}
      </div>
    )
  }

  const save = async (patch: Partial<UserSettings>) => setSettings(await updateSettings(patch))

  return (
    <div className="mx-auto w-full max-w-[1040px] px-6 py-14">
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="border-l-4 border-accent pl-4 text-4xl font-bold text-fg">Настройки</h1>
        <p className="!mb-8 pl-5 text-base text-soft">Управляй своим аккаунтом</p>

        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <h2 className="flex items-center gap-2 border-b border-line px-6 py-4 text-lg font-semibold text-fg">
            <User size={20} className="text-accent-ink" aria-hidden="true" />
            Аккаунт
          </h2>
          <div className="divide-y divide-line">
            <EditableRow
              label="Имя пользователя"
              value={settings.username}
              rules={{
                required: 'Введите имя пользователя',
                minLength: { value: 3, message: 'Минимум 3 символа' },
                pattern: { value: /^[\w-]+$/, message: 'Только буквы, цифры, _ и -' },
              }}
              onSave={(username) => save({ username })}
            />
            <EditableRow
              label="Email"
              value={settings.email}
              inputType="email"
              rules={{
                required: 'Введите email',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Введите корректный email' },
              }}
              onSave={(email) => save({ email })}
            />
            <EditableRow
              label="GitHub"
              value={settings.github}
              valueIcon={<GithubIcon width={18} height={18} />}
              placeholder="github.com/username"
              rules={{
                required: 'Введите адрес профиля',
                pattern: { value: /^(https?:\/\/)?(www\.)?github\.com\/[\w-]+\/?$/i, message: 'Формат: github.com/username' },
              }}
              onSave={(github) => save({ github: github.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') })}
              onRemove={() => save({ github: null })}
            />
            <VisibilityRow
              value={settings.historyVisibility}
              onChange={async (v) => setSettings(await updateHistoryVisibility(v))}
            />
            <PasswordForm />
          </div>
        </section>

        <DeleteAccount />
      </div>
    </div>
  )
}
