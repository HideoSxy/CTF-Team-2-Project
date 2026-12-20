import { creators } from '../../data/creators'
import { SITE_URL } from '../../data/legal/common'
import { OPERATOR } from '../../data/legal/operator'

export function Contacts() {
  const hasContacts = Boolean(OPERATOR.name || OPERATOR.address || OPERATOR.email)
  return (
    <div className="mx-auto w-full max-w-[1040px] px-6 py-14 max-sm:py-10">
      <title>Контакты – CTF Workbench</title>
      <h1 className="text-4xl font-bold text-fg max-sm:text-3xl">Контакты</h1>

      <div className="mt-8 space-y-4">
        <section className="rounded-2xl border border-line bg-surface px-7 py-6 max-sm:px-5">
          <h2 className="text-xl font-semibold text-fg">О проекте</h2>
          <p className="mt-3 text-base leading-relaxed text-soft">
            CTF Workbench – учебный проект студентов Московского политехнического университета. Платформа учит
            задачам CTF с нуля: обучающие материалы, задания с флагами, рейтинг и профиль.
          </p>
          <p className="mt-3 text-base text-soft">
            Адрес сайта:{' '}
            <a href={SITE_URL} className="text-accent-ink underline underline-offset-2 hover:opacity-80">
              {SITE_URL.replace('https://', '')}
            </a>
          </p>
        </section>

        {creators.length > 0 && (
          <section className="rounded-2xl border border-line bg-surface px-7 py-6 max-sm:px-5">
            <h2 className="text-xl font-semibold text-fg">Создатели</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {creators.map((name) => (
                <li key={name} className="rounded-xl border border-line bg-inset px-4 py-2.5 text-base text-fg">
                  {name}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rounded-2xl border border-line bg-surface px-7 py-6 max-sm:px-5">
          <h2 className="text-xl font-semibold text-fg">Связаться с нами</h2>
          {hasContacts ? (
            <dl className="mt-3 space-y-2 text-base text-soft">
              {OPERATOR.name && (
                <div>
                  <dt className="text-muted">Оператор</dt>
                  <dd>{OPERATOR.name}</dd>
                </div>
              )}
              {OPERATOR.address && (
                <div>
                  <dt className="text-muted">Адрес</dt>
                  <dd>{OPERATOR.address}</dd>
                </div>
              )}
              {OPERATOR.email && (
                <div>
                  <dt className="text-muted">Электронная почта</dt>
                  <dd>
                    <a href={`mailto:${OPERATOR.email}`} className="text-accent-ink underline underline-offset-2 hover:opacity-80">
                      {OPERATOR.email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="mt-3 text-base leading-relaxed text-soft">Способы связи появятся на этой странице позже.</p>
          )}
        </section>
      </div>
    </div>
  )
}
