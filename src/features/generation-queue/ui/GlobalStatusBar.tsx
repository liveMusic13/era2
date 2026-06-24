import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Spinner } from '@/shared/ui'
import { cn } from '@/shared/lib'
import { TYPE_LABEL } from '../lib/taskDisplay'
import { useActiveSummary } from '../model/useQueue'
import { ProgressBar } from './ProgressBar'

const WRAP =
  'fixed z-50 inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-80 animate-rise'
const PANEL =
  'border border-border bg-popover shadow-xl rounded-t-2xl sm:rounded-2xl ' +
  'p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4'

/**
 * Global floating indicator — visible over any screen while generations are
 * active. Reads the same store as the queue page (single source of truth), so
 * counts and progress always match. Hidden when nothing is active.
 */
export function GlobalStatusBar() {
  const { activeCount, avgProgress, tasks } = useActiveSummary()
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()

  if (activeCount === 0) return null

  const goToQueue = () => navigate('/queue')
  const onCardKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      goToQueue()
    }
  }

  // ── Collapsed pill (bonus) ───────────────────────────────
  if (collapsed) {
    return (
      <div className={cn(WRAP, 'flex sm:justify-end')}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={cn(
            'flex w-full items-center gap-2 sm:w-auto',
            'border border-border bg-popover px-4 py-3 shadow-xl',
            'rounded-t-2xl sm:rounded-full',
          )}
        >
          <Spinner />
          <span className="text-sm font-medium">
            {activeCount} генераций · {avgProgress}%
          </span>
          <ChevronUp className="size-4 text-muted-foreground" />
        </button>
      </div>
    )
  }

  // ── Single active task → compact card ────────────────────
  if (activeCount === 1) {
    const task = tasks[0]
    return (
      <div className={WRAP}>
        <div
          role="button"
          tabIndex={0}
          onClick={goToQueue}
          onKeyDown={onCardKey}
          className={cn(PANEL, 'cursor-pointer')}
        >
          <div className="flex items-center gap-3">
            <Spinner />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{task.model}</p>
              <p className="text-xs text-muted-foreground">
                {TYPE_LABEL[task.type]}
              </p>
            </div>
            <span className="font-mono text-sm tabular-nums">
              {Math.round(task.progress)}%
            </span>
            <CollapseButton onClick={() => setCollapsed(true)} />
          </div>
          <ProgressBar value={task.progress} className="mt-3" />
        </div>
      </div>
    )
  }

  // ── Multiple active → expanded widget ────────────────────
  return (
    <div className={WRAP}>
      <div className={PANEL}>
        <div className="flex items-center gap-2">
          <Spinner />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Генерации идут</p>
            <p className="text-xs text-muted-foreground">
              {activeCount} активны · {avgProgress}%
            </p>
          </div>
          <CollapseButton onClick={() => setCollapsed(true)} />
        </div>

        <ul className="mt-3 space-y-2.5">
          {tasks.slice(0, 3).map((task) => (
            <li key={task.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-foreground">{task.model}</p>
                <ProgressBar value={task.progress} className="mt-1" />
              </div>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {Math.round(task.progress)}%
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={goToQueue}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-secondary py-2 text-sm font-medium text-foreground transition-colors hover:bg-era-bg-2"
        >
          Открыть очередь
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  )
}

function CollapseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Свернуть"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
    >
      <ChevronDown className="size-4" />
    </button>
  )
}
