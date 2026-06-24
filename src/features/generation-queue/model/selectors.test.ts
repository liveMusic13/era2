import { describe, expect, it } from 'vitest'
import type { GenerationTask } from '@/entities/generation-task'
import {
  defaultFilters,
  selectActiveCount,
  selectActiveTasks,
  selectAverageProgress,
  selectCounts,
  selectQueuePosition,
  selectQueuePositions,
  selectVisibleTasks,
} from './selectors'

const task = (over: Partial<GenerationTask> = {}): GenerationTask => ({
  id: 't',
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

const sample: GenerationTask[] = [
  task({ id: 'a', status: 'running', progress: 40, createdAt: 5, prompt: 'Кот' }),
  task({ id: 'b', status: 'queued', createdAt: 3, prompt: 'Собака' }),
  task({ id: 'c', status: 'queued', createdAt: 1, prompt: 'Кит', type: 'image' }),
  task({ id: 'd', status: 'done', progress: 100, createdAt: 2 }),
  task({ id: 'e', status: 'failed', createdAt: 4 }),
]

describe('selectCounts', () => {
  it('tallies every status', () => {
    expect(selectCounts(sample)).toEqual({
      queued: 2,
      running: 1,
      done: 1,
      failed: 1,
      canceled: 0,
      total: 5,
    })
  })
})

describe('active aggregates', () => {
  it('counts running + queued', () => {
    expect(selectActiveCount(sample)).toBe(3)
  })

  it('averages progress over active tasks (queued = 0)', () => {
    // running 40 + queued 0 + queued 0 => 13
    expect(selectAverageProgress(sample)).toBe(13)
  })

  it('orders active tasks running-first then FIFO', () => {
    expect(selectActiveTasks(sample).map((t) => t.id)).toEqual(['a', 'c', 'b'])
  })
})

describe('queue position', () => {
  it('is 1-based FIFO over queued tasks', () => {
    expect(selectQueuePosition(sample, 'c')).toBe(1) // oldest queued
    expect(selectQueuePosition(sample, 'b')).toBe(2)
    expect(selectQueuePosition(sample, 'a')).toBe(0) // not queued
  })

  it('builds a full positions map', () => {
    expect(selectQueuePositions(sample)).toEqual({ c: 1, b: 2 })
  })
})

describe('selectVisibleTasks', () => {
  it('defaults to newest-first', () => {
    expect(selectVisibleTasks(sample, defaultFilters).map((t) => t.id)).toEqual([
      'a',
      'e',
      'b',
      'd',
      'c',
    ])
  })

  it('sorts oldest-first', () => {
    const ids = selectVisibleTasks(sample, {
      ...defaultFilters,
      sort: 'oldest',
    }).map((t) => t.id)
    expect(ids).toEqual(['c', 'd', 'b', 'e', 'a'])
  })

  it('filters by status', () => {
    const ids = selectVisibleTasks(sample, {
      ...defaultFilters,
      status: 'queued',
    }).map((t) => t.id)
    expect(ids.sort()).toEqual(['b', 'c'])
  })

  it('filters by type', () => {
    const ids = selectVisibleTasks(sample, {
      ...defaultFilters,
      type: 'image',
    }).map((t) => t.id)
    expect(ids).toEqual(['c'])
  })

  it('searches the prompt case-insensitively', () => {
    const ids = selectVisibleTasks(sample, {
      ...defaultFilters,
      query: 'к',
    }).map((t) => t.id)
    // "Кот" and "Кит" contain "к" (case-insensitive); "Собака" too
    expect(ids.sort()).toEqual(['a', 'b', 'c'])
  })
})
