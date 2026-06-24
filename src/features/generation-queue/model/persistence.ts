import type { GenerationTask } from '@/entities/generation-task'

const STORAGE_KEY = 'era2.queue.v1'

/** Read persisted tasks, or null if absent/corrupt. */
export function loadTasks(): GenerationTask[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as GenerationTask[]) : null
  } catch {
    return null
  }
}

export function saveTasks(tasks: GenerationTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // storage full / unavailable — non-fatal
  }
}

export function clearTasks(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

let pending: ReturnType<typeof setTimeout> | null = null
let latest: GenerationTask[] | null = null

/** Trailing-throttled save so progress ticks don't hammer localStorage. */
export function saveTasksThrottled(tasks: GenerationTask[], wait = 1000): void {
  latest = tasks
  if (pending !== null) return
  pending = setTimeout(() => {
    pending = null
    if (latest) saveTasks(latest)
  }, wait)
}
