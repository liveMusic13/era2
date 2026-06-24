import { cn } from '@/shared/lib'

export interface ProgressBarProps {
  /** 0..100 */
  value: number
  className?: string
  /** Track + fill colors (CSS). Defaults to the running accent. */
  color?: string
}

/** Thin animated progress track. Width transition keeps growth smooth. */
export function ProgressBar({ value, className, color }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-secondary',
        className,
      )}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{
          width: `${clamped}%`,
          backgroundColor: color ?? 'var(--color-primary)',
        }}
      />
    </div>
  )
}
