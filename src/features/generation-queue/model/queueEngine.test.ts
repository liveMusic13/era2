import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GenerationTask } from '@/entities/generation-task'
import { queueReducer, type QueueState } from './queueReducer'
import {
  MAX_CONCURRENT,
  createQueueEngine,
  type QueueEngineDeps,
} from './queueEngine'

const task = (over: Partial<GenerationTask> = {}): GenerationTask => ({
  id: 't',
  type: 'text',
  model: 'GPT-4o',
  prompt: 'p',
  status: 'queued',
  progress: 0,
  credits: 1,
  etaSec: 1,
  createdAt: 0,
  ...over,
})

/** A live store backed by the real reducer, plus engine deps wired to it. */
function harness(tasks: GenerationTask[], random = () => 0.99) {
  let state: QueueState = { tasks, init: 'ready' }
  const apply = (a: Parameters<typeof queueReducer>[1]) => {
    state = queueReducer(state, a)
  }
  const deps: QueueEngineDeps = {
    getTasks: () => state.tasks,
    start: (id) => apply({ type: 'task/start', id, at: 1 }),
    progress: (id, value) => apply({ type: 'task/progress', id, progress: value }),
    complete: (id) => apply({ type: 'task/complete', id, at: 1 }),
    fail: (id, error) => apply({ type: 'task/fail', id, error, at: 1 }),
    random,
    intervalMs: 1000,
  }
  const cancel = (id: string) => apply({ type: 'task/cancel', id, at: 1 })
  return { get: () => state.tasks, deps, cancel }
}

const byStatus = (tasks: GenerationTask[], s: GenerationTask['status']) =>
  tasks.filter((t) => t.status === s)

describe('queueEngine — slot limit & FIFO', () => {
  it(`never runs more than MAX_CONCURRENT (${MAX_CONCURRENT}) at once`, () => {
    const h = harness([
      task({ id: 'a', createdAt: 1 }),
      task({ id: 'b', createdAt: 2 }),
      task({ id: 'c', createdAt: 3 }),
      task({ id: 'd', createdAt: 4 }),
    ])
    const engine = createQueueEngine(h.deps)

    engine.tick()
    let running = byStatus(h.get(), 'running')
    expect(running).toHaveLength(MAX_CONCURRENT)
    // oldest two by createdAt got the slots (FIFO)
    expect(running.map((t) => t.id).sort()).toEqual(['a', 'b'])

    engine.tick()
    expect(byStatus(h.get(), 'running')).toHaveLength(MAX_CONCURRENT)
  })

  it('pulls the next queued task when a slot frees up', () => {
    // 'a' is about to finish; once done, 'c' should start.
    const h = harness([
      task({ id: 'a', status: 'running', progress: 95, createdAt: 1 }),
      task({ id: 'b', status: 'running', progress: 10, createdAt: 2 }),
      task({ id: 'c', status: 'queued', createdAt: 3 }),
    ])
    const engine = createQueueEngine(h.deps)

    engine.tick() // 'a' crosses 100 -> done, slot frees
    expect(byStatus(h.get(), 'done').map((t) => t.id)).toEqual(['a'])

    engine.tick() // free slot taken by 'c'
    expect(h.get().find((t) => t.id === 'c')!.status).toBe('running')
  })
})

describe('queueEngine — progress lifecycle', () => {
  it('advances a running task to completion (no failure with high random)', () => {
    const h = harness([task({ id: 'a', status: 'running', progress: 0 })])
    const engine = createQueueEngine(h.deps)
    for (let i = 0; i < 20; i++) engine.tick()
    expect(h.get()[0].status).toBe('done')
    expect(h.get()[0].progress).toBe(100)
  })

  it('fails a task (~deterministic) when random forces it', () => {
    // random()=0 -> willFail true, failAt=20, smallest step, first error message
    const h = harness([task({ id: 'a', status: 'running', progress: 0 })], () => 0)
    const engine = createQueueEngine(h.deps)
    for (let i = 0; i < 10; i++) engine.tick()
    const t = h.get()[0]
    expect(t.status).toBe('failed')
    expect(t.error).toBe('Недостаточно кредитов')
  })
})

describe('queueEngine — cancel stops progress immediately', () => {
  it('does not tick a task after it is canceled (no dotik)', () => {
    const h = harness([task({ id: 'a', status: 'running', progress: 30 })])
    const engine = createQueueEngine(h.deps)

    h.cancel('a')
    const progressAtCancel = h.get()[0].progress
    engine.tick()
    engine.tick()

    expect(h.get()[0].status).toBe('canceled')
    expect(h.get()[0].progress).toBe(progressAtCancel)
  })
})

describe('queueEngine — timer lifecycle', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts/stops the interval and clears it on stop', () => {
    const h = harness([task({ id: 'a' })])
    const engine = createQueueEngine(h.deps)

    expect(engine.isRunning()).toBe(false)
    engine.start()
    expect(engine.isRunning()).toBe(true)

    vi.advanceTimersByTime(1000)
    expect(byStatus(h.get(), 'running')).toHaveLength(1)

    engine.stop()
    expect(engine.isRunning()).toBe(false)
    const runningAfterStop = byStatus(h.get(), 'running').length
    vi.advanceTimersByTime(5000)
    // no further processing after stop
    expect(byStatus(h.get(), 'running')).toHaveLength(runningAfterStop)
  })
})
