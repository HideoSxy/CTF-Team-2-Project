import { buildDemoTask, DEFAULT_DEMO_FLAG, demoFlags, TASKS_TOTAL } from '../data/tasks'
import { topics } from '../data/topics'
import type { FlagResult, Task } from '../types/tasks'

// Пока бэкенда нет, возвращаем демо-данные. Потом заменить тело функций, например:
//   const res = await fetch(`/api/topics/${topicId}/tasks/${taskId}`, { credentials: 'include' })
//   if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`)
//   return (await res.json()) as Task

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')
const solvedDemo = new Set<string>()

export async function getTask(topicId: string, taskId: string): Promise<Task> {
  const topic = topics.find((t) => slug(t.name) === topicId)
  const number = Number(taskId)
  if (!topic || !Number.isInteger(number) || number < 1 || number > TASKS_TOTAL) {
    throw new Error('Задание не найдено')
  }
  const task = buildDemoTask(topicId, topic.name, number)
  return { ...task, solved: solvedDemo.has(`${topicId}/${taskId}`) }
}

export async function submitFlag(topicId: string, taskId: string, flag: string): Promise<FlagResult> {
  await new Promise((r) => setTimeout(r, 400))
  const expected = demoFlags[Number(taskId)] ?? DEFAULT_DEMO_FLAG
  const correct = flag.trim() === expected
  if (correct) solvedDemo.add(`${topicId}/${taskId}`)
  return { correct }
}
