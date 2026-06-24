import type { GenerationTask } from '@/entities/generation-task'
import { Pill } from '@/shared/ui'
import { cn } from '@/shared/lib'
import { formatTaskMeta } from '../lib/formatEta'
import { STATUS_META } from '../lib/taskDisplay'
import { StatusBadge } from './StatusBadge'
import { ProgressBar } from './ProgressBar'
import { TaskActions } from './TaskActions'
import { TaskTypeIcon } from './TaskTypeIcon'

export interface TaskRowProps {
  task: GenerationTask
  /** FIFO position (queued only). */
  position: number
  onCancel: (id: string) => void
  onRetry: (id: string) => void
  onDownload: (id: string) => void
  onRemove: (id: string) => void
}

/** List row for desktop / tablet. */
export function TaskRow({
  task,
  position,
  onCancel,
  onRetry,
  onDownload,
  onRemove,
}: TaskRowProps) {
  const isRunning = task.status === 'running'
  const meta = STATUS_META[task.status]

  return (
    <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-era-fg-low/40">
      <div className="flex items-center gap-4">
        <TaskTypeIcon type={task.type} />

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground">{task.prompt}</p>
          <div className="mt-1.5 flex items-center gap-2 text-xs">
            <Pill dotColor={meta.color}>{task.model}</Pill>
            <span
              className={cn(
                'truncate',
                task.status === 'failed'
                  ? 'text-destructive'
                  : 'text-muted-foreground',
              )}
            >
              {formatTaskMeta(task, position)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {isRunning && (
            <span className="font-mono text-sm tabular-nums text-foreground">
              {Math.round(task.progress)}%
            </span>
          )}
          <StatusBadge status={task.status} />
          <TaskActions
            status={task.status}
            onCancel={() => onCancel(task.id)}
            onRetry={() => onRetry(task.id)}
            onDownload={() => onDownload(task.id)}
            onRemove={() => onRemove(task.id)}
          />
        </div>
      </div>

      {isRunning && <ProgressBar value={task.progress} className="mt-3" />}
    </div>
  )
}
