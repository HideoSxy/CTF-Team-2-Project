import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Icon } from '../../components/Icon'

// Демо-проверка на фронтенде. Когда появится бэкенд, сравнение заменяется запросом (fetch) на сервер.
const REVERSED = '}galf_tsr1f_ruoy{galf'
const ANSWER = [...REVERSED].reverse().join('')

type FormValues = { flag: string }

export function FirstFlag() {
  const [solved, setSolved] = useState(false)
  const [shaking, setShaking] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { flag: '' } })

  const error = errors.flag?.message

  const onSubmit = ({ flag }: FormValues) => {
    if (flag.trim() === ANSWER) {
      setSolved(true)
      return
    }
    setError('flag', { type: 'validate', message: 'Неверный флаг. Проверь символы и регистр.' })
    setShaking(true)
  }

  const inputState = solved
    ? 'border-accent bg-accent/10'
    : error
      ? 'border-danger'
      : 'border-field focus:border-accent'

  return (
    <section className="px-6 pb-[72px] pt-14">
      <div className="mx-auto mb-10 flex flex-col items-center gap-4 text-center">
        <p className="text-[17px] font-semibold text-accent-ink">Попробуй прямо сейчас</p>
        <h2 className="text-[38px] font-bold text-fg max-lg:text-4xl max-sm:text-3xl">Твой первый флаг</h2>
      </div>

      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 rounded-[20px] border border-line bg-surface p-8">
        <div>
          <span className="inline-block rounded-lg bg-accent/15 px-3 py-[5px] text-base font-semibold text-accent-ink">
            Easy
          </span>
        </div>

        <p className="text-lg leading-7 text-soft">Флаг случайно записали задом наперёд. Восстанови оригинал.</p>

        <div className="flex items-center justify-center rounded-xl border border-line bg-inset px-4 py-[22px]">
          <code className="break-all text-center font-mono text-2xl font-medium text-fg max-sm:text-xl">{REVERSED}</code>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="flex gap-3 max-sm:flex-col">
            <div className="relative flex-1">
              <label htmlFor="flag" className="sr-only">
                Флаг
              </label>
              <Icon
                name="flag"
                className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${solved ? 'text-accent-ink' : 'text-muted'}`}
              />
              <input
                id="flag"
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="flag{...}"
                readOnly={solved}
                aria-invalid={error ? true : undefined}
                aria-describedby="flag-status"
                onAnimationEnd={() => setShaking(false)}
                className={`h-[52px] w-full rounded-xl border bg-inset pl-12 pr-12 font-mono text-lg text-fg outline-none placeholder:text-muted ${inputState} ${
                  shaking ? 'animate-shake' : ''
                }`}
                {...register('flag', {
                  required: 'Введи флаг.',
                  pattern: { value: /^flag\{.+\}$/, message: 'Флаг выглядит так: flag{...}' },
                })}
              />
              {solved && (
                <Icon name="check" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-accent-ink" />
              )}
            </div>
            <button
              type="submit"
              disabled={solved}
              className={`h-[52px] rounded-xl text-[17px] font-semibold transition-[filter] w-40 max-sm:w-full ${
                solved ? 'cursor-default bg-accent/15 text-accent-ink' : 'bg-accent text-on-accent hover:brightness-110'
              }`}
            >
              {solved ? 'Верно' : 'Отправить'}
            </button>
          </div>

          {/* Сообщение появляется только после отправки */}
          <div id="flag-status" role="status">
            {solved ? (
              <p className="mt-3 flex items-center gap-2 text-base font-medium text-accent-ink">
                <Icon name="check" size={18} />
                Верно! Ты нашёл свой первый флаг.
              </p>
            ) : (
              error && <p className="mt-3 text-base text-danger">{error}</p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
