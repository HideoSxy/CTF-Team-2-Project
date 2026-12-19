import { getRating } from '../../api/stats'
import { useAsync } from '../../hooks/useAsync'
import type { RatingEntry } from '../../types/stats'

function Row({ entry, isMe = false }: { entry: RatingEntry; isMe?: boolean }) {
  const rankStyle = isMe
    ? 'text-accent'
    : entry.rank <= 3
      ? 'bg-accent/15 text-accent'
      : 'text-muted'

  return (
    <tr className={isMe ? 'border-t border-accent/30 bg-accent/10' : 'border-t border-line'}>
      <td className="w-28 px-5 py-3">
        <span className={`inline-grid size-9 place-items-center rounded-full text-base font-semibold ${rankStyle}`}>
          {entry.rank}
        </span>
      </td>
      <td className="px-5 py-3">
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`grid size-9 place-items-center rounded-full text-base font-semibold ${isMe ? 'bg-accent text-black' : 'bg-accent/15 text-accent'}`}
          >
            {entry.username[0].toUpperCase()}
          </span>
          <span className="text-fg">{entry.username}</span>
          {isMe && <span className="rounded-md bg-accent/15 px-2 py-0.5 text-base text-accent">Вы</span>}
        </span>
      </td>
      <td className="px-5 py-3 text-right font-bold text-fg">{entry.solved}</td>
    </tr>
  )
}

export function Rating() {
  const { data, error } = useAsync((signal) => getRating(signal), [])

  return (
    <div className="mx-auto w-full max-w-[1040px] px-6 py-14">
      <h1 className="border-l-4 border-accent pl-4 text-4xl font-bold text-fg">Рейтинг</h1>
      <p className="mb-8 mt-2 pl-5 text-base text-soft">Топ-10 участников по числу решённых задач</p>

      <div role="status">
        {error && <p className="text-danger">{error}</p>}
        {!data && !error && <p className="text-muted">Загрузка…</p>}
      </div>

      {data && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full text-base">
            <caption className="sr-only">Топ-10 участников и ваше место</caption>
            <thead>
              <tr className="text-left text-muted">
                <th scope="col" className="px-5 py-3 font-medium">Место</th>
                <th scope="col" className="px-5 py-3 font-medium">Участник</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Решено</th>
              </tr>
            </thead>
            <tbody>
              {data.top.map((entry) => (
                <Row key={entry.rank} entry={entry} />
              ))}
              {data.me && data.me.rank > 10 && (
                <>
                  <tr aria-hidden="true" className="border-t border-line">
                    <td colSpan={3} className="py-1 text-center text-muted">···</td>
                  </tr>
                  <Row entry={data.me} isMe />
                </>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
