import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const COMMAND = 'strings dump.bin | grep flag'
const OUTPUT = 'flag{welcome_to_workbench}'

type Stage = 'typing' | 'output' | 'done'

/**
 * Окно терминала в стиле macOS. Анимация одна и проигрывается один раз, когда окно целиком появилось на экране:
 * команда набирается по буквам, затем появляется результат, курсор мигает.
 * При prefers-reduced-motion сразу показывается итоговое состояние.
 */
export function TerminalWindow() {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [typed, setTyped] = useState(reduced ? COMMAND.length : 0)
  const [stage, setStage] = useState<Stage>(reduced ? 'done' : 'typing')

  // Запуск, когда терминал попал в область видимости
  useEffect(() => {
    if (reduced || !ref.current) return
    // threshold 0.99: анимация стартует, когда окно терминала показано целиком, а не едва выглянуло
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.99 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [reduced])

  // Сценарий: набор команды (45 мс на символ) → пауза 0,4 с → результат → приглашение
  useEffect(() => {
    if (reduced || !started) return
    const timers: number[] = []
    let i = 0
    const interval = window.setInterval(() => {
      i += 1
      setTyped(i)
      if (i >= COMMAND.length) {
        window.clearInterval(interval)
        timers.push(
          window.setTimeout(() => {
            setStage('output')
            timers.push(window.setTimeout(() => setStage('done'), 250))
          }, 400),
        )
      }
    }, 45)
    return () => {
      window.clearInterval(interval)
      timers.forEach(window.clearTimeout)
    }
  }, [started, reduced])

  const cursor = <span className="ml-0.5 inline-block h-[18px] w-[9px] translate-y-[3px] animate-blink bg-[#20b2aa]" />

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Пример работы в терминале: команда strings dump.bin | grep flag находит строку flag{welcome_to_workbench}"
      className="mx-auto w-full max-w-[760px] overflow-hidden rounded-xl border border-white/15 bg-[#0a0f0f] text-left shadow-none"
    >
      <div className="flex items-center gap-2 bg-[#161f1e] px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
      </div>
      <div className="space-y-2 px-[22px] pb-[18px] pt-4 font-mono text-base leading-[22px] text-[#e8efee]">
        <div>
          <span className="mr-2.5 font-medium text-[#20b2aa]">$</span>
          {COMMAND.slice(0, typed)}
          {stage === 'typing' && cursor}
        </div>
        <div className={`text-[#20b2aa] ${stage === 'typing' ? 'invisible' : ''}`}>{OUTPUT}</div>
        <div className={stage === 'done' ? '' : 'invisible'}>
          <span className="mr-2.5 font-medium text-[#20b2aa]">$</span>
          {cursor}
        </div>
      </div>
    </div>
  )
}
