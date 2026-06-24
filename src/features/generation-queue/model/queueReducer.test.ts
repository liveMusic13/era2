import { describe, expect, it } from 'vitest'
import type { GenerationTask, TaskStatus } from '@/entities/generation-task'
import {
  initialQueueState,
  queueReducer,
  type QueueState,
} from './queueReducer'

const task = (over: Partial<GenerationTask> = {}): GenerationTask => ({
  id: 't1',
  type: 'text',
  model: 'GPT-4o',
  prompt: 'prompt',
  status: 'queued',
  progress: 0,
  credits: 1,
  etaSec: 1,
  createdAt: 0,
  ...over,
})

const stateWith = (...tasks: GenerationTask[]): QueueState => ({
  tasks,
  init: 'ready',
})

const find = (s: QueueState, id = 't1') => s.tasks.find((t) => t.id === id)!

describe('queueReducer — init lifecycle', () => {
  it('moves through loading -> ready with tasks', () => {
    let s = queueReducer(initialQueueState, { type: 'init/start' })
    expect(s.init).toBe('loading')
    s = queueReducer(s, { type: 'init/success', tasks: [task()] })
    expect(s.init).toBe('ready')
    expect(s.tasks).toHaveLength(1)
  })

  it('records init error', () => {
    const s = queueReducer(initialQueueState, { type: 'init/error' })
    expect(s.init).toBe('error')
  })
})

describe('queueReducer — state machine transitions', () => {
  it('start: queued -> running, stamps startedAt', () => {
    const s = queueReducer(stateWith(task({ status: 'queued' })), {
      type: 'task/start',
      id: 't1',
      at: 100,
    })
    expect(find(s).status).toBe('running')
    expect(find(s).startedAt).toBe(100)
  })

  it('start is a no-op for a non-queued task', () => {
    const before = stateWith(task({ status: 'running' }))
    const after = queueReducer(before, { type: 'task/start', id: 't1', at: 1 })
    expect(after.tasks).toBe(before.tasks) // same reference, nothing changed
  })

  it('progress only applies to running and is clamped 0..100', () => {
    const running = stateWith(task({ status: 'running', progress: 10 }))
    expect(
      find(queueReducer(running, { type: 'task/progress', id: 't1', progress: 150 }))
        .progress,
    ).toBe(100)
    expect(
      find(queueReducer(running, { type: 'task/progress', id: 't1', progress: -5 }))
        .progress,
    ).toBe(0)

    const queued = stateWith(task({ status: 'queued' }))
    const after = queueReducer(queued, {
      type: 'task/progress',
      id: 't1',
      progress: 50,
    })
    expect(find(after).progress).toBe(0)
  })

  it('complete: running -> done at 100%', () => {
    const s = queueReducer(stateWith(task({ status: 'running', progress: 80 })), {
      type: 'task/complete',
      id: 't1',
      at: 200,
    })
    expect(find(s).status).toBe('done')
    expect(find(s).progress).toBe(100)
    expect(find(s).finishedAt).toBe(200)
  })

  it('fail: running -> failed with message', () => {
    const s = queueReducer(stateWith(task({ status: 'running' })), {
      type: 'task/fail',
      id: 't1',
      error: 'Превышено время ожидания',
      at: 200,
    })
    expect(find(s).status).toBe('failed')
    expect(find(s).error).toBe('Превышено время ожидания')
  })

  it('cancel works from queued and running, not from terminal', () => {
    expect(
      find(
        queueReducer(stateWith(task({ status: 'queued' })), {
          type: 'task/cancel',
          id: 't1',
          at: 1,
        }),
      ).status,
    ).toBe('canceled')
    expect(
      find(
        queueReducer(stateWith(task({ status: 'running' })), {
          type: 'task/cancel',
          id: 't1',
          at: 1,
        }),
      ).status,
    ).toBe('canceled')

    const done = stateWith(task({ status: 'done' }))
    expect(queueReducer(done, { type: 'task/cancel', id: 't1', at: 1 }).tasks).toBe(
      done.tasks,
    )
  })

  it('retry: failed/canceled -> queued and resets run fields', () => {
    const s = queueReducer(
      stateWith(
        task({
          status: 'failed',
          progress: 42,
          error: 'boom',
          startedAt: 1,
          finishedAt: 2,
          createdAt: 0,
        }),
      ),
      { type: 'task/retry', id: 't1', at: 999 },
    )
    const t = find(s)
    expect(t.status).toBe('queued')
    expect(t.progress).toBe(0)
    expect(t.error).toBeUndefined()
    expect(t.startedAt).toBeUndefined()
    expect(t.finishedAt).toBeUndefined()
    expect(t.createdAt).toBe(999) // re-queued at the back
  })
})

describe('queueReducer — list operations', () => {
  it('remove deletes a single task', () => {
    const s = queueReducer(stateWith(task({ id: 'a' }), task({ id: 'b' })), {
      type: 'task/remove',
      id: 'a',
    })
    expect(s.tasks.map((t) => t.id)).toEqual(['b'])
  })

  it('clearDone removes only done tasks', () => {
    const s = queueReducer(
      stateWith(
        task({ id: 'a', status: 'done' }),
        task({ id: 'b', status: 'running' }),
        task({ id: 'c', status: 'done' }),
      ),
      { type: 'tasks/clearDone' },
    )
    expect(s.tasks.map((t) => t.id)).toEqual(['b'])
  })

  it('hydrate normalizes running -> queued and keeps the rest', () => {
    const statuses: TaskStatus[] = ['running', 'done', 'failed', 'queued']
    const s = queueReducer(initialQueueState, {
      type: 'tasks/hydrate',
      tasks: statuses.map((status, i) =>
        task({ id: `t${i}`, status, progress: 55, startedAt: 5 }),
      ),
    })
    expect(s.init).toBe('ready')
    expect(s.tasks[0].status).toBe('queued') // was running
    expect(s.tasks[0].progress).toBe(0)
    expect(s.tasks[0].startedAt).toBeUndefined()
    expect(s.tasks[1].status).toBe('done') // untouched
  })
})
