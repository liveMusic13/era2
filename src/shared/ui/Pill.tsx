import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib'

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  /** CSS color for the leading dot. Omit to hide the dot. */
  dotColor?: string
}

/** Compact label with an optional status dot (e.g. a model name). */
export function Pill({ className, dotColor, children, ...props }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1',
        'font-mono text-xs text-secondary-foreground',
        className,
      )}
      {...props}
    >
      {dotColor && (
        <span
          aria-hidden
          className="size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
      {children}
    </span>
  )
}
