import { useEffect, useRef, useState } from 'react'
import { Download, MoreHorizontal, RotateCcw, Trash2, X } from 'lucide-react'
import type { TaskStatus } from '@/entities/generation-task'
import { IconButton } from '@/shared/ui'
import { cn } from '@/shared/lib'

export interface TaskActionsProps {
  status: TaskStatus
  onCancel: () => void
  onRetry: () => void
  onDownload: () => void
  onRemove: () => void
  className?: string
}

/** Status-driven controls: cancel / retry / download + an always-on "…" menu. */
export function TaskActions({
  status,
  onCancel,
  onRetry,
  onDownload,
  onRemove,
  className,
}: TaskActionsProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isActive = status === 'running' || status === 'queued'
  const canRetry = status === 'failed' || status === 'canceled'

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {isActive && (
        <IconButton size="sm" aria-label="Отменить" onClick={onCancel}>
          <X />
        </IconButton>
      )}
      {canRetry && (
        <IconButton size="sm" aria-label="Повторить" onClick={onRetry}>
          <RotateCcw />
        </IconButton>
      )}
      {status === 'done' && (
        <IconButton size="sm" aria-label="Скачать" onClick={onDownload}>
          <Download />
        </IconButton>
      )}

      <div ref={menuRef} className="relative">
        <IconButton
          size="sm"
          aria-label="Ещё"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <MoreHorizontal />
        </IconButton>
        {open && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-1 min-w-36 overflow-hidden rounded-lg border border-border bg-popover py-1 shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onRemove()
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-secondary"
            >
              <Trash2 className="size-4" />
              Удалить
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
