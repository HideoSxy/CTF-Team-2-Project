import type { Difficulty, ProfileData } from '../../types/stats'

// Классы записаны целиком, чтобы Tailwind их увидел.
// У Medium и Hard нет токенов в index.css: если появятся, заменить.
const stroke: Record<Difficulty, string> = {
  Easy: 'stroke-accent',
  Medium: 'stroke-amber-500/75',
  Hard: 'stroke-red-400',
}
const bg: Record<Difficulty, string> = {
  Easy: 'bg-accent',
  Medium: 'bg-amber-500/75',
  Hard: 'bg-red-400',
}

const R = 43
const WIDTH = 14
const C = 2 * Math.PI * R
const GAP = 2.5 // просвет между сегментами

export function DifficultyDonut({ data }: { data: ProfileData['byDifficulty'] }) {
  const keys = Object.keys(data) as Difficulty[]
  const sum = keys.reduce((s, k) => s + data[k].solved, 0)
  let offset = 0

  return (
    <div className="flex flex-1 flex-wrap items-center gap-x-10 gap-y-6">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth={WIDTH} className="stroke-inset" />
          {keys.map((k) => {
            const len = sum ? (data[k].solved / sum) * C : 0
            const visible = Math.max(len - GAP, 0)
            const circle = (
              <circle
                key={k}
                cx="50"
                cy="50"
                r={R}
                fill="none"
                strokeWidth={WIDTH}
                strokeDasharray={`${visible} ${C - visible}`}
                strokeDashoffset={-(offset + GAP / 2)}
                className={stroke[k]}
              />
            )
            offset += len
            return circle
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <b className="text-4xl leading-none text-fg">{sum}</b>
          <span className="mt-1 text-base text-soft">решено</span>
        </div>
      </div>
      <ul className="min-w-48 flex-1 space-y-4 text-base">
        {keys.map((k) => (
          <li key={k} className="flex items-center gap-3 text-fg">
            <span aria-hidden="true" className={`size-3 rounded-full ${bg[k]}`} />
            <span>{k}</span>
            <span className="ml-auto text-muted">
              {data[k].solved} / {data[k].total}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
