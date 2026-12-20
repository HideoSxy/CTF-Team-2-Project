import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { changePassword } from '../../api/settings'

type PasswordFormData = { currentPassword: string; newPassword: string; repeatPassword: string }
type FieldName = keyof PasswordFormData

const fields: { name: FieldName; label: string }[] = [
  { name: 'currentPassword', label: 'Текущий пароль' },
  { name: 'newPassword', label: 'Новый пароль' },
  { name: 'repeatPassword', label: 'Повторите новый пароль' },
]

export function PasswordForm() {
  const [shown, setShown] = useState<Record<FieldName, boolean>>({
    currentPassword: false,
    newPassword: false,
    repeatPassword: false,
  })
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>()

  const rules: Record<FieldName, Parameters<typeof register>[1]> = {
    currentPassword: { required: 'Введите текущий пароль' },
    newPassword: {
      required: 'Введите новый пароль',
      minLength: { value: 8, message: 'Пароль должен быть не короче 8 символов' },
    },
    repeatPassword: {
      required: 'Повторите новый пароль',
      validate: (v) => v === getValues('newPassword') || 'Пароли не совпадают',
    },
  }

  const onSubmit = async (data: PasswordFormData) => {
    setStatus(null)
    try {
      await changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword })
      reset()
      setStatus({ ok: true, text: 'Пароль изменён' })
    } catch (e) {
      setStatus({ ok: false, text: e instanceof Error ? e.message : 'Не удалось сменить пароль. Попробуйте позже.' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 px-6 py-5">
      <h3 className="text-base text-muted">Пароль</h3>

      {fields.map(({ name, label }) => (
        <div key={name} className="space-y-1.5">
          <label htmlFor={name} className="text-base font-medium text-fg">
            {label}
          </label>
          <div className="relative">
            <Lock size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              id={name}
              type={shown[name] ? 'text' : 'password'}
              autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
              aria-invalid={errors[name] ? true : undefined}
              className="w-full rounded-lg border border-field bg-inset py-3 pl-10 pr-12 text-base text-fg focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent aria-[invalid=true]:border-danger"
              {...register(name, rules[name])}
            />
            <button
              type="button"
              onClick={() => setShown((s) => ({ ...s, [name]: !s[name] }))}
              aria-label={shown[name] ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={shown[name]}
              className="absolute inset-y-0 right-0 flex items-center rounded-lg pr-3 text-muted transition-colors hover:text-fg"
            >
              {shown[name] ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p role="status" className="text-base text-danger empty:hidden">
            {errors[name]?.message}
          </p>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-on-accent transition-[filter] hover:brightness-110 disabled:opacity-50"
        >
          {isSubmitting ? 'Сохранение…' : 'Сменить пароль'}
        </button>
        <p role="status" className={`text-base empty:hidden ${status?.ok ? 'text-accent-ink' : 'text-danger'}`}>
          {status?.text}
        </p>
      </div>
    </form>
  )
}
