import { describe, expect, it } from 'vitest'
import type { GenerationTask } from '@/entities/generation-task'
import {
  formatCompletedIn,
  formatCredits,
  formatDuration,
  formatEta,
  formatTaskMeta,
} from './formatEta'

const task = (over: Partial<GenerationTask> = {}): GenerationTask => ({
  id: 't',
  type: 'text',
  model: 'GPT-4o',
  prompt: 'p',
  status: 'queued',
  progress: 0,
  credits: 80,
  etaSec: 30,
  createdAt: 0,
  ...over,
})

describe('formatDuration', () => {
  it('formats seconds and minutes', () => {
    expect(formatDuration(30)).toBe('30 сек')
    expect(formatDuration(120)).toBe('2 мин')
    expect(formatDuration(65)).toBe('1 мин 5 сек')
    expect(formatDuration(-3)).toBe('0 сек')
  })
})

describe('formatEta / formatCredits', () => {
  it('prefixes eta and suffixes credits', () => {
    expect(formatEta(30)).toBe('≈ 30 сек')
    expect(formatCredits(80)).toBe('80 cr')
  })
})

describe('formatCompletedIn', () => {
  it('uses started/finished delta', () => {
    expect(
      formatCompletedIn(task({ startedAt: 1000, finishedAt: 13_000 })),
    ).toBe('готово за 12 сек')
  })

  it('returns null without timestamps', () => {
    expect(formatCompletedIn(task())).toBeNull()
  })
})

describe('formatTaskMeta', () => {
  it('queued shows position', () => {
    expect(formatTaskMeta(task({ status: 'queued', credits: 6 }), 3)).toBe(
      'позиция 3 в очереди · 6 cr',
    )
  })

  it('running shows eta', () => {
    expect(formatTaskMeta(task({ status: 'running', etaSec: 30 }))).toBe(
      '≈ 30 сек · 80 cr',
    )
  })

  it('done shows completion time', () => {
    expect(
      formatTaskMeta(
        task({ status: 'done', startedAt: 0, finishedAt: 12_000 }),
      ),
    ).toBe('готово за 12 сек · 80 cr')
  })

  it('failed shows the error', () => {
    expect(
      formatTaskMeta(task({ status: 'failed', error: 'Превышено время ожидания' })),
    ).toBe('Превышено время ожидания')
  })
})
