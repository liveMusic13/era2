import { Inbox, SearchX, type LucideIcon } from 'lucide-react'

export interface EmptyStateProps {
  /** "empty" — no tasks at all; "filtered" — nothing matches the filters. */
  variant?: 'empty' | 'filtered'
  title?: string
  description?: string
}

const PRESET: Record<
  NonNullable<EmptyStateProps['variant']>,
  { icon: LucideIcon; title: string; description: string }
> = {
  empty: {
    icon: Inbox,
    title: 'Очередь пуста',
    description: 'Здесь появятся ваши задачи генерации.',
  },
  filtered: {
    icon: SearchX,
    title: 'Ничего не найдено',
    description: 'Попробуйте изменить фильтры или поисковый запрос.',
  },
}

export function EmptyState({ variant = 'empty', title, description }: EmptyStateProps) {
  const preset = PRESET[variant]
  const Icon = preset.icon
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 font-medium text-foreground">{title ?? preset.title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description ?? preset.description}
      </p>
    </div>
  )
}
