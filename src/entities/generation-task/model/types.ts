/** Kind of generation — drives icon, placeholder and engine speed. */
export type GenType = 'text' | 'image' | 'video' | 'audio'

/** Finite-state-machine status of a single task. */
export type TaskStatus =
  | 'queued'
  | 'running'
  | 'done'
  | 'failed'
  | 'canceled'

/** A single generation job. The one and only domain entity. */
export interface GenerationTask {
  id: string
  type: GenType
  /** Display model name, e.g. "Midjourney v6". */
  model: string
  /** User prompt (may be long — UI truncates). */
  prompt: string
  status: TaskStatus
  /** Progress 0..100. Meaningful while running; 100 when done. */
  progress: number
  /** Cost in credits. */
  credits: number
  /** Estimated total processing time, seconds. */
  etaSec: number
  /** Epoch ms when created — FIFO ordering key for the queue. */
  createdAt: number
  /** Epoch ms when the task entered `running`. */
  startedAt?: number
  /** Epoch ms when the task reached a terminal state. */
  finishedAt?: number
  /** Human-readable reason, present when `status === 'failed'`. */
  error?: string
}

/** Statuses that count as "active" (occupy/await an engine slot). */
export const ACTIVE_STATUSES: readonly TaskStatus[] = ['queued', 'running']

/** Statuses the engine never touches again. */
export const TERMINAL_STATUSES: readonly TaskStatus[] = [
  'done',
  'failed',
  'canceled',
]

export function isActive(task: GenerationTask): boolean {
  return ACTIVE_STATUSES.includes(task.status)
}

export function isTerminal(task: GenerationTask): boolean {
  return TERMINAL_STATUSES.includes(task.status)
}
