import { Fragment } from 'react'
import { Icon } from '../../components/Icon'
import { topics } from '../../data/topics'

const steps = [
  {
    title: 'Найди флаг',
    text: 'Изучи задачу и найди скрытую строку – флаг. Если не получится сразу – есть подсказки и обучение.',
  },
  { title: 'Проверь ответ', text: 'Введи найденный флаг в поле ответа и сразу узнай, верно ли решение.' },
  { title: 'Поднимайся в рейтинге', text: 'Решай задания и поднимайся в общем рейтинге.' },
]

export function WhatIsCtf() {
  return (
    <section className="border-y border-line bg-band py-16">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center gap-6 px-6 text-center">
        <p className="text-[17px] font-semibold text-accent-ink">Что такое CTF?</p>
        <h2 className="max-w-[900px] text-[38px] font-bold leading-[46px] text-fg max-lg:text-4xl max-lg:leading-tight max-sm:text-3xl">
          CTF – это задачи по кибербезопасности, где ты ищешь скрытые флаги.
        </h2>
        <p className="text-xl text-muted">Задания охватывают ключевые направления кибербезопасности:</p>

        <ul className="flex flex-wrap justify-center gap-2.5">
          {topics.map((t) => (
            <li
              key={t.name}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface py-[11px] pl-3.5 pr-[18px] text-[17px] font-medium text-fg"
            >
              <Icon name={t.icon} className="text-accent-ink" />
              {t.name}
            </li>
          ))}
        </ul>

        <ol className="mt-4 grid w-full grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 text-left max-md:grid-cols-1 max-md:gap-4">
          {steps.map((s, i) => (
            <Fragment key={s.title}>
              {i > 0 && (
                <li aria-hidden="true" className="flex items-center text-muted max-md:hidden">
                  <Icon name="chevronRight" />
                </li>
              )}
              <li className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[26px]">
                <span className="grid size-9 place-items-center rounded-full bg-accent/15 text-lg font-bold text-accent-ink">
                  {i + 1}
                </span>
                <h3 className="text-xl font-semibold text-fg">{s.title}</h3>
                <p className="text-[17px] leading-6 text-muted">{s.text}</p>
              </li>
            </Fragment>
          ))}
        </ol>
      </div>
    </section>
  )
}
