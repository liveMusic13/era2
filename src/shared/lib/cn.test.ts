import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', false, 'b', undefined, 'c')).toBe('a b c')
  })

  it('lets later Tailwind utilities win on conflict', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })
})
