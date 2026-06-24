import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib'

/** Pulsing placeholder block used by loading states. */
export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-secondary', className)}
      {...props}
    />
  )
}
