import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib'

export interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label = 'Загрузка' }: SpinnerProps) {
  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cn('size-4 animate-spin text-primary', className)}
    />
  )
}
