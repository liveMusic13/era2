import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, LayoutGrid, Search, X } from 'lucide-react'
import { useFilters, useQueueActions } from '@/features/generation-queue'
import { IconButton, Input } from '@/shared/ui'
import { cn } from '@/shared/lib'

const roundButton = 'rounded-full bg-secondary'

/** Global top app bar: brand + model search + quick actions + avatar. */
export function Header() {
  const { setFilters } = useQueueActions()
  const { model } = useFilters()
  const [term, setTerm] = useState(model)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  // Push the model search to the store (debounced) and surface results by
  // jumping to the queue when the user starts searching from another screen.
  useEffect(() => {
    const id = setTimeout(() => {
      setFilters({ model: term })
      if (term.trim() && location.pathname !== '/queue') navigate('/queue')
    }, 300)
    return () => clearTimeout(id)
  }, [term, setFilters, navigate, location.pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6">
        {/* Mobile/tablet expanded search (swaps with the bar below lg) */}
        <div
          className={cn(
            'w-full items-center gap-2',
            mobileOpen ? 'flex lg:hidden' : 'hidden',
          )}
        >
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input
            type="search"
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Поиск моделей"
            aria-label="Поиск моделей"
            className="flex-1 border-0 bg-transparent px-0 focus-visible:ring-0"
          />
          <IconButton
            aria-label="Закрыть поиск"
            className={roundButton}
            onClick={() => setMobileOpen(false)}
          >
            <X />
          </IconButton>
        </div>

        {/* Default bar */}
        <div
          className={cn(
            'w-full items-center justify-between gap-4',
            mobileOpen ? 'hidden lg:flex' : 'flex',
          )}
        >
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              E
            </span>
            <span className="text-sm font-semibold text-foreground">era2</span>
            <span className="text-xs text-muted-foreground">.ai</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="relative hidden lg:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Поиск моделей"
                aria-label="Поиск моделей"
                className="w-56 rounded-full pl-9"
              />
            </div>

            <IconButton
              aria-label="Поиск моделей"
              className={cn(roundButton, 'lg:hidden')}
              onClick={() => setMobileOpen(true)}
            >
              <Search />
            </IconButton>

            <IconButton aria-label="Все модели" className={roundButton}>
              <LayoutGrid />
            </IconButton>
            <IconButton aria-label="Назад" className={roundButton}>
              <ChevronLeft />
            </IconButton>

            <button
              type="button"
              aria-label="Профиль"
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: '#7c5cff' }}
            >
              A
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
