import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Pencil, X } from 'lucide-react'

type Props = {
  label: string
  value: string | null
  /** Иконка слева от значения (например, GitHub) */
  valueIcon?: ReactNode
  inputType?: 'text' | 'email'
  placeholder?: string
  /** Правила проверки значения */
  rules: { required: string; pattern?: { value: RegExp; message: string }; minLength?: { value: number; message: string } }
  /** Сохраняет значение; при ошибке бросает Error с текстом для пользователя */
  onSave: (value: string) => Promise<void>
  /** Если передано – показывается кнопка «Убрать» */
  onRemove?: () => Promise<void>
}

export const btnOutline =
  'inline-flex items-center gap-1.5 rounded-lg border border-accent px-3 py-1.5 text-base text-accent-ink transition-colors hover:bg-accent/10 disabled:opacity-50'
const btnPlain =
  'inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-base text-soft transition-colors hover:bg-fg/5 disabled:opacity-50'

export function EditableRow({ label, value, valueIcon, inputType = 'text', placeholder, rules, onSave, onRemove }: Props) {
  const [editing, setEditing] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ value: string }>({ defaultValues: { value: value ?? '' } })

  const startEdit = () => {
    reset({ value: value ?? '' })
    setServerError(null)
    setEditing(true)
  }

  const submit = async ({ value: v }: { value: string }) => {
    setServerError(null)
    try {
      await onSave(v.trim())
      setEditing(false)
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Не удалось сохранить. Попробуйте позже.')
    }
  }

  const remove = async () => {
    if (!onRemove) return
    try {
      await onRemove()
    } catch {
      setServerError('Не удалось убрать. Попробуйте позже.')
    }
  }

  const message = errors.value?.message ?? serverError
  const inputId = `field-${label}`

  return (
    <div className="px-6 py-4">
      {editing ? (
        <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-wrap items-start gap-3">
          <div className="min-w-56 flex-1">
            <label htmlFor={inputId} className="text-base text-muted">
              {label}
            </label>
            <input
              id={inputId}
              type={inputType}
              placeholder={placeholder}
              autoFocus
              aria-invalid={message ? true : undefined}
              className="mt-1 w-full rounded-lg border border-field bg-inset px-3 py-2.5 text-base text-fg placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent aria-[invalid=true]:border-danger"
              {...register('value', rules)}
            />
            <p role="status" className="mt-1 text-base text-danger empty:hidden">
              {message}
            </p>
          </div>
          <div className="flex gap-2 pt-7">
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-accent px-4 py-1.5 text-base font-semibold text-on-accent hover:brightness-110 disabled:opacity-50">
              Сохранить
            </button>
            <button type="button" onClick={() => setEditing(false)} className={btnPlain}>
              Отмена
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-base text-muted">{label}</p>
            <p className="flex items-center gap-2 text-base font-medium text-fg">
              {valueIcon}
              {value ?? <span className="font-normal text-muted">Не указан</span>}
            </p>
            <p role="status" className="text-base text-danger empty:hidden">
              {serverError}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={startEdit} className={btnOutline}>
              <Pencil size={16} aria-hidden="true" />
              {value === null ? 'Добавить' : 'Изменить'}
              <span className="sr-only"> {label}</span>
            </button>
            {onRemove && value !== null && (
              <button type="button" onClick={remove} className={btnPlain}>
                <X size={16} aria-hidden="true" />
                Убрать
                <span className="sr-only"> {label}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
