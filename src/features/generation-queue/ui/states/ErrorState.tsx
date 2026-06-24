import { AlertTriangle } from 'lucide-react'
import { Button } from '@/shared/ui'

export interface ErrorStateProps {
  onRetry: () => void
  title?: string
  description?: string
}

/** Init-failure state with a retry affordance. */
export function ErrorState({
  onRetry,
  title = 'Не удалось загрузить очередь',
  description = 'Что-то пошло не так при инициализации. Попробуйте ещё раз.',
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/40 px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 font-medium text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      <Button className="mt-5" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  )
}
