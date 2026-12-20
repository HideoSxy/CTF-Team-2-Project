import { Fragment, useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Clause, LegalDocument } from '../../data/legal/types'

const linkCls = 'text-accent-ink underline underline-offset-2 transition-opacity hover:opacity-80'
/** [УКАЗАТЬ: ...] – незаполненный реквизит; [текст](ссылка) – ссылка. */
const TOKEN_RE = /\[:[^\]]*\]|\[([^\]]+)\]\(([^)]+)\)/g
const LETTERS = 'абвгдежзиклмнопрстуфхцчшщэюя'

function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN_RE)) {
    const start = m.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    const label = m[1]
    const href = m[2]
    if (label === undefined || href === undefined) {
      // пометка о незаполненном реквизите – заметная, чтобы её нельзя было пропустить
      parts.push(
        <mark key={start} className="rounded px-1 font-semibold">
          {m[0]}
        </mark>,
      )
    } else if (href.startsWith('/')) {
      parts.push(
        <Link key={start} to={href} className={linkCls}>
          {label}
        </Link>,
      )
    } else {
      parts.push(
        <a key={start} href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
          {label}
        </a>,
      )
    }
    last = start + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  )
}

function ClauseView({ clause, number }: { clause: Clause; number: string }) {
  const text = typeof clause === 'string' ? clause : clause.text
  const items = typeof clause === 'string' ? [] : clause.items
  return (
    <div>
      <p className="text-base leading-relaxed text-soft">
        <span className="mr-2 font-semibold text-fg">{number}</span>
        <Inline text={text} />
      </p>
      {items.length > 0 && (
        <ul className="mt-2 space-y-1.5 pl-6">
          {items.map((item, i) => (
            <li key={item} className="flex gap-2 text-base leading-relaxed text-soft">
              <span className="shrink-0 text-muted">{LETTERS[i]})</span>
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function LegalPage({ doc }: { doc: LegalDocument }) {
  // Открываем документ с самого верха, а не с позиции футера, откуда перешли
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [doc])
  return (
    <div className="mx-auto w-full max-w-[1040px] px-6 py-14 max-sm:py-10">
      <title>{`${doc.title} – CTF Workbench`}</title>
      <article className="mx-auto max-w-[860px] rounded-2xl border border-line bg-surface px-12 py-12 max-md:px-6 max-md:py-8">
        <header className="text-center">
          <h1 className="text-2xl font-bold uppercase leading-snug text-fg max-sm:text-xl">{doc.title}</h1>
          {doc.subtitle && <p className="mt-2 text-base text-soft">{doc.subtitle}</p>}
          <p className="mt-4 text-base text-muted">Редакция от {doc.updated}</p>
        </header>

        {doc.intro?.map((p) => (
          <p key={p} className="mt-6 text-base leading-relaxed text-soft">
            <Inline text={p} />
          </p>
        ))}

        {doc.sections.map((section, s) => (
          <section key={section.title} className="mt-8">
            <h2 className="mb-4 text-center text-base font-bold uppercase leading-snug text-fg">
              {s + 1}. {section.title}
            </h2>
            <div className="space-y-3">
              {section.clauses.map((clause, c) => (
                <ClauseView key={c} clause={clause} number={`${s + 1}.${c + 1}.`} />
              ))}
            </div>
          </section>
        ))}
      </article>
    </div>
  )
}
