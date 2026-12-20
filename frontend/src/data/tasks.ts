import type { Task } from '../types/tasks'

export const TASKS_TOTAL = 12

const titles = [
  'Первый шаг', 'Скрытый файл', 'Метаданные', 'Строки в дампе', 'Удалённое письмо', 'Сетевой след',
  'Журнал событий', 'Архив с паролем', 'Временная метка', 'Образ диска', 'Реестр Windows', 'Финальный дамп',
]

/** Демо-флаги. Настоящая проверка будет на сервере. */
export const demoFlags: Record<number, string> = { 4: 'flag{strings_in_memory}' }
export const DEFAULT_DEMO_FLAG = 'flag{demo}'

/** Демо-задания темы Forensics (номер 1..12). Подробно заполнено только четвёртое. */
export function buildDemoTask(topicId: string, topicName: string, number: number): Task {
  const base: Task = {
    id: String(number),
    topicId,
    topicName,
    title: titles[number - 1],
    difficulty: 'Easy',
    description: 'Описание задания появится позже. Для проверки страницы введи flag{demo}.',
    files: [],
    hints: ['Начни с самого простого способа.', 'Посмотри внимательнее на данные.'],
    solved: false,
    number,
    total: TASKS_TOTAL,
  }
  if (number !== 4) return base
  return {
    ...base,
    description:
      'Тебе передали дамп памяти небольшого процесса. Где-то среди тысяч строк остался забытый секрет – похоже, разработчик оставил его прямо в памяти. Изучи файл и найди флаг в формате flag{...}.',
    files: [
      { name: 'dump.bin', size: 64_082, url: '/demo/dump.bin' },
      { name: 'README.txt', size: 160, url: '/demo/README.txt' },
    ],
    hints: [
      'Не обязательно разбираться в формате – иногда достаточно прочитать всё, что похоже на текст.',
      'В Linux есть утилита strings, она достаёт читаемые строки из любого файла.',
      'Выведи результат strings в grep и поищи слово flag.',
    ],
  }
}
