import type { GenerationTask, GenType } from '@/entities/generation-task'

/** Max tasks in `running` at once. Free a slot -> pull next queued (FIFO). */
export const MAX_CONCURRENT = 2

/** Scheduler tick period (ms). */
const TICK_MS = 500

/** Probability a given task fails somewhere mid-flight. */
const FAIL_CHANCE = 0.15

export const ERROR_MESSAGES = [
  'Недостаточно кредитов',
  'Превышено время ожидания',
  'Модель временно недоступна',
] as const

/** Progress added per tick, [min, max] — video/audio are slower than text/image. */
const STEP_BY_TYPE: Record<GenType, readonly [number, number]> = {
  text: [10, 18],
  image: [5, 10],
  video: [2, 4],
  audio: [3, 6],
}

export interface QueueEngineDeps {
  /** Read the current single source of truth. */
  getTasks: () => GenerationTask[]
  start: (id: string) => void
  progress: (id: string, value: number) => void
  complete: (id: string) => void
  fail: (id: string, error: string) => void
  /** Injectable for deterministic tests (defaults to Math.random). */
  random?: () => number
  /** Injectable tick period (defaults to ~500ms). */
  intervalMs?: number
}

export interface QueueEngine {
  start: () => void
  stop: () => void
  isRunning: () => boolean
  /** One scheduler step — exposed for tests; the loop calls it internally. */
  tick: () => void
}

interface TaskPlan {
  /** Progress threshold at which this run should fail, or null if it succeeds. */
  failAt: number | null
}

/**
 * Mock processing engine. A single interval is the only writer driving the
 * store, so there is one controlled source of mutation. Per-run "plans"
 * (decided once at start) keep the ~15% failure stable instead of re-rolling
 * every tick.
 */
export function createQueueEngine(deps: QueueEngineDeps): QueueEngine {
  const random = deps.random ?? Math.random
  const intervalMs = deps.intervalMs ?? TICK_MS
  const plans = new Map<string, TaskPlan>()
  let timer: ReturnType<typeof setInterval> | null = null

  function planFor(id: string): TaskPlan {
    let plan = plans.get(id)
    if (!plan) {
      const willFail = random() < FAIL_CHANCE
      plan = { failAt: willFail ? 20 + Math.floor(random() * 70) : null }
      plans.set(id, plan)
    }
    return plan
  }

  function stepFor(type: GenType): number {
    const [min, max] = STEP_BY_TYPE[type]
    return min + random() * (max - min)
  }

  function fillSlots(tasks: GenerationTask[]): void {
    const runningCount = tasks.filter((t) => t.status === 'running').length
    let free = MAX_CONCURRENT - runningCount
    if (free <= 0) return

    const queued = tasks
      .filter((t) => t.status === 'queued')
      .sort((a, b) => a.createdAt - b.createdAt)

    for (const task of queued) {
      if (free <= 0) break
      deps.start(task.id)
      free--
    }
  }

  function advance(tasks: GenerationTask[]): void {
    for (const task of tasks) {
      if (task.status !== 'running') continue
      const plan = planFor(task.id)
      const next = task.progress + stepFor(task.type)

      if (plan.failAt !== null && next >= plan.failAt) {
        const error = ERROR_MESSAGES[Math.floor(random() * ERROR_MESSAGES.length)]
        deps.fail(task.id, error)
        plans.delete(task.id)
      } else if (next >= 100) {
        deps.complete(task.id)
        plans.delete(task.id)
      } else {
        deps.progress(task.id, next)
      }
    }
  }

  function prunePlans(tasks: GenerationTask[]): void {
    for (const id of [...plans.keys()]) {
      const task = tasks.find((t) => t.id === id)
      if (!task || task.status !== 'running') plans.delete(id)
    }
  }

  function tick(): void {
    const tasks = deps.getTasks()
    // Tasks started this tick advance only from the next one (no instant jump).
    fillSlots(tasks)
    advance(tasks)
    prunePlans(tasks)
  }

  return {
    start() {
      if (timer === null) timer = setInterval(tick, intervalMs)
    },
    stop() {
      if (timer !== null) {
        clearInterval(timer)
        timer = null
      }
      plans.clear()
    },
    isRunning: () => timer !== null,
    tick,
  }
}
