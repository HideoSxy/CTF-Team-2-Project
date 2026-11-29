import { creators } from '../../data/creators'

export function Creators() {
  return (
    <section className="px-6 pb-20">
      <div className="mx-auto w-full max-w-[1040px] rounded-2xl border border-line bg-surface px-7 pb-7 pt-6">
        <h2 className="text-xl font-semibold text-fg">Создатели:</h2>
        {creators.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {creators.map((name) => (
              <li key={name} className="rounded-xl border border-line bg-inset px-4 py-2.5 text-base text-fg">
                {name}
              </li>
            ))}
          </ul>
        ) : (
          // Пока список пуст – показывается пустое поле
          <div aria-hidden="true" className="mt-4 h-[52px] rounded-xl border border-dashed border-line-strong" />
        )}
      </div>
    </section>
  )
}
