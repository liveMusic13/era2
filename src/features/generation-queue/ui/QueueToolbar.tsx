import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { Button, Input } from '@/shared/ui'
import { cn } from '@/shared/lib'
import type {
  QueueFilters,
  SortOrder,
  StatusFilter,
} from '../model/selectors'

export interface QueueToolbarProps {
  filters: QueueFilters
  onChange: (patch: Partial<QueueFilters>) => void
}

const STATUS_CHIPS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'queued', label: 'В очереди' },
  { value: 'running', label: 'Идёт' },
  { value: 'done', label: 'Готово' },
  { value: 'failed', label: 'Ошибка' },
]

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
]

export function QueueToolbar({ filters, onChange }: QueueToolbarProps) {
  // Local mirror of the search box; pushed to the store with a debounce.
  const [query, setQuery] = useState(filters.query)

  useEffect(() => {
    const id = setTimeout(() => onChange({ query }), 300)
    return () => clearTimeout(id)
  }, [query, onChange])

  // Custom sort dropdown (native <select> popup can't be styled / anchored).
  const [sortOpen, setSortOpen] = useState(false)
  const sortRef = useRef<HTMLDivElement>(null)
  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? ''

  useEffect(() => {
    if (!sortOpen) return
    const onDown = (e: MouseEvent) => {
      if (!sortRef.current?.contains(e.target as Node)) setSortOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSortOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [sortOpen])

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="-mb-1 flex gap-2 overflow-x-auto pb-1">
        {STATUS_CHIPS.map((chip) => {
          const active = filters.status === chip.value
          return (
            <Button
              key={chip.value}
              size="sm"
              variant={active ? 'primary' : 'secondary'}
              aria-pressed={active}
              onClick={() => onChange({ status: chip.value })}
              className="shrink-0"
            >
              {chip.label}
            </Button>
          )
        })}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по промпту…"
            className="pl-9"
            aria-label="Поиск по промпту"
          />
        </div>

        <div ref={sortRef} className="relative shrink-0">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
            aria-label="Сортировка"
            onClick={() => setSortOpen((v) => !v)}
            className={cn(
              'flex h-10 items-center gap-2 rounded-lg border border-border bg-input pr-2.5 pl-3 text-sm text-foreground',
              'transition-colors outline-none hover:border-era-fg-low/40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40',
            )}
          >
            <span className="whitespace-nowrap">{sortLabel}</span>
            <ChevronDown
              className={cn(
                'size-4 text-muted-foreground transition-transform',
                sortOpen && 'rotate-180',
              )}
            />
          </button>

          {sortOpen && (
            <div
              role="listbox"
              className="absolute right-0 z-20 mt-1 min-w-44 overflow-hidden rounded-lg border border-border bg-popover py-1 shadow-lg"
            >
              {SORT_OPTIONS.map((opt) => {
                const selected = filters.sort === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange({ sort: opt.value })
                      setSortOpen(false)
                    }}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-secondary"
                  >
                    {opt.label}
                    {selected && <Check className="size-4 text-primary" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
