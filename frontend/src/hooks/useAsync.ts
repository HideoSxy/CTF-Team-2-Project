import { useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | null
  error: string | null
}

/** Вызывает load один раз и хранит данные/ошибку. load должна быть стабильной (функция из src/api). */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null })

  useEffect(() => {
    let alive = true
    load()
      .then((data) => alive && setState({ data, error: null }))
      .catch(() => alive && setState({ data: null, error: 'Не удалось загрузить данные. Попробуйте позже.' }))
    return () => {
      alive = false
    }
  }, [load])

  return state
}
