import type {
  GenerationTask,
  GenType,
  TaskStatus,
} from '@/entities/generation-task'

export type StatusFilter = 'all' | TaskStatus
export type TypeFilter = 'all' | GenType
export type SortOrder = 'newest' | 'oldest'

export interface QueueFilters {
  status: StatusFilter
  type: TypeFilter
  /** Search over the prompt text (toolbar search). */
  query: string
  /** Search over the model name (header "Поиск моделей"). */
  model: string
  sort: SortOrder
}

export const defaultFilters: QueueFilters = {
  status: 'all',
  type: 'all',
  query: '',
  model: '',
  sort: 'newest',
}

export interface QueueCounts {
  queued: number
  running: number
  done: number
  failed: number
  canceled: number
  total: number
}

/** The four header counters (+ extras). Reactive — recomputed from tasks. */
export function selectCounts(tasks: GenerationTask[]): QueueCounts {
  const counts: QueueCounts = {
    queued: 0,
    running: 0,
    done: 0,
    failed: 0,
    canceled: 0,
    total: tasks.length,
  }
  for (const task of tasks) counts[task.status]++
  return counts
}

/** Number of tasks that are "active" (running + queued). */
export function selectActiveCount(tasks: GenerationTask[]): number {
  return tasks.reduce(
    (n, t) => (t.status === 'running' || t.status === 'queued' ? n + 1 : n),
    0,
  )
}

/** Averaged progress across active tasks (0..100), queued counted as 0. */
export function selectAverageProgress(tasks: GenerationTask[]): number {
  let sum = 0
  let count = 0
  for (const t of tasks) {
    if (t.status === 'running' || t.status === 'queued') {
      sum += t.progress
      count++
    }
  }
  return count === 0 ? 0 : Math.round(sum / count)
}

/** 1-based position of a queued task in FIFO order; 0 if not queued. */
export function selectQueuePosition(
  tasks: GenerationTask[],
  id: string,
): number {
  const queued = tasks
    .filter((t) => t.status === 'queued')
    .sort((a, b) => a.createdAt - b.createdAt)
  const index = queued.findIndex((t) => t.id === id)
  return index === -1 ? 0 : index + 1
}

/** Map of queued task id -> 1-based FIFO position (for rendering all rows). */
export function selectQueuePositions(
  tasks: GenerationTask[],
): Record<string, number> {
  const positions: Record<string, number> = {}
  tasks
    .filter((t) => t.status === 'queued')
    .sort((a, b) => a.createdAt - b.createdAt)
    .forEach((t, i) => {
      positions[t.id] = i + 1
    })
  return positions
}

/** Active tasks for the floating status bar (running first, then queued). */
export function selectActiveTasks(tasks: GenerationTask[]): GenerationTask[] {
  return tasks
    .filter((t) => t.status === 'running' || t.status === 'queued')
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'running' ? -1 : 1
      return a.createdAt - b.createdAt
    })
}

/** Apply status + type filters, prompt search and sort order. */
export function selectVisibleTasks(
  tasks: GenerationTask[],
  filters: QueueFilters,
): GenerationTask[] {
  const query = filters.query.trim().toLowerCase()
  const model = filters.model.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    if (filters.status !== 'all' && task.status !== filters.status) return false
    if (filters.type !== 'all' && task.type !== filters.type) return false
    if (query && !task.prompt.toLowerCase().includes(query)) return false
    if (model && !task.model.toLowerCase().includes(model)) return false
    return true
  })

  const direction = filters.sort === 'newest' ? -1 : 1
  return filtered.sort((a, b) => direction * (a.createdAt - b.createdAt))
}
