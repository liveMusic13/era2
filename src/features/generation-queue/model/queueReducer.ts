import type { GenerationTask, TaskStatus } from '@/entities/generation-task'

/** Init lifecycle of the queue (seed loading). */
export type InitStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface QueueState {
  tasks: GenerationTask[]
  init: InitStatus
}

export const initialQueueState: QueueState = {
  tasks: [],
  init: 'idle',
}

/**
 * Every state-machine transition + user/engine action.
 * Engine-driven actions carry `at` (epoch ms) so the reducer stays pure
 * and deterministic — no `Date.now()` inside.
 */
export type QueueAction =
  | { type: 'init/start' }
  | { type: 'init/success'; tasks: GenerationTask[] }
  | { type: 'init/error' }
  | { type: 'task/enqueue'; task: GenerationTask }
  | { type: 'task/start'; id: string; at: number }
  | { type: 'task/progress'; id: string; progress: number }
  | { type: 'task/complete'; id: string; at: number }
  | { type: 'task/fail'; id: string; error: string; at: number }
  | { type: 'task/cancel'; id: string; at: number }
  | { type: 'task/retry'; id: string; at: number }
  | { type: 'task/remove'; id: string }
  | { type: 'tasks/clearDone' }
  | { type: 'tasks/hydrate'; tasks: GenerationTask[] }

/** Allowed source statuses for each transition (the finite-state machine). */
const CAN: Record<string, readonly TaskStatus[]> = {
  start: ['queued'],
  progress: ['running'],
  complete: ['running'],
  fail: ['running'],
  cancel: ['queued', 'running'],
  retry: ['failed', 'canceled'],
}

function clampProgress(value: number): number {
  if (value < 0) return 0
  if (value > 100) return 100
  return value
}

/** Apply `patch` to task `id` only when its current status permits `gate`. */
function transition(
  tasks: GenerationTask[],
  id: string,
  gate: keyof typeof CAN,
  patch: (task: GenerationTask) => GenerationTask,
): GenerationTask[] {
  let changed = false
  const next = tasks.map((task) => {
    if (task.id !== id) return task
    if (!CAN[gate].includes(task.status)) return task
    changed = true
    return patch(task)
  })
  // Avoid producing a new array reference when nothing matched.
  return changed ? next : tasks
}

/** On restore, in-flight `running` tasks are reset to `queued` (see README). */
function normalizeOnHydrate(task: GenerationTask): GenerationTask {
  if (task.status !== 'running') return task
  return { ...task, status: 'queued', progress: 0, startedAt: undefined }
}

export function queueReducer(
  state: QueueState,
  action: QueueAction,
): QueueState {
  switch (action.type) {
    case 'init/start':
      return { ...state, init: 'loading' }
    case 'init/success':
      return { tasks: action.tasks, init: 'ready' }
    case 'init/error':
      return { ...state, init: 'error' }

    case 'task/enqueue':
      return { ...state, tasks: [...state.tasks, action.task] }

    case 'task/start':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'start', (t) => ({
          ...t,
          status: 'running',
          startedAt: action.at,
          progress: 0,
        })),
      }

    case 'task/progress':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'progress', (t) => ({
          ...t,
          progress: clampProgress(action.progress),
        })),
      }

    case 'task/complete':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'complete', (t) => ({
          ...t,
          status: 'done',
          progress: 100,
          finishedAt: action.at,
        })),
      }

    case 'task/fail':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'fail', (t) => ({
          ...t,
          status: 'failed',
          error: action.error,
          finishedAt: action.at,
        })),
      }

    case 'task/cancel':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'cancel', (t) => ({
          ...t,
          status: 'canceled',
          error: 'отменено пользователем',
          finishedAt: action.at,
        })),
      }

    case 'task/retry':
      return {
        ...state,
        tasks: transition(state.tasks, action.id, 'retry', (t) => ({
          ...t,
          status: 'queued',
          progress: 0,
          error: undefined,
          startedAt: undefined,
          finishedAt: undefined,
          createdAt: action.at,
        })),
      }

    case 'task/remove':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
      }

    case 'tasks/clearDone':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.status !== 'done'),
      }

    case 'tasks/hydrate':
      return { tasks: action.tasks.map(normalizeOnHydrate), init: 'ready' }

    default:
      return state
  }
}
