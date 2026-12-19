import { useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | null
  error: string | null
}

/** Вызывает load при монтировании и при смене deps, отменяет запрос при размонтировании. */
export function useAsync<T>(
  load: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[],
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    setState({ data: null, error: null })
    load(controller.signal)
      .then((data) => setState({ data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({
          data: null,
          error: error instanceof Error ? error.message : 'Не удалось загрузить данные.',
        })
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
