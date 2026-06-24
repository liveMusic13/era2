import type { GenerationTask } from '@/entities/generation-task'
import { Card, Pill } from '@/shared/ui'
import { cn } from '@/shared/lib'
import { formatTaskMeta } from '../lib/formatEta'
import { STATUS_META } from '../lib/taskDisplay'
import { StatusBadge } from './StatusBadge'
import { ProgressBar } from './ProgressBar'
import { TaskActions } from './TaskActions'
import { TaskTypeIcon } from './TaskTypeIcon'

export interface TaskCardProps {
  task: GenerationTask
  position: number
  onCancel: (id: string) => void
  onRetry: (id: string) => void
  onDownload: (id: string) => void
  onRemove: (id: string) => void
}

/** Stacked card for mobile. */
export function TaskCard({
  task,
  position,
  onCancel,
  onRetry,
  onDownload,
  onRemove,
}: TaskCardProps) {
  const isRunning = task.status === 'running'
  const meta = STATUS_META[task.status]

  return (
    <Card className="p-4">
      <div className="flex gap-3">
        <TaskTypeIcon type={task.type} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-medium leading-snug text-foreground">
            {task.prompt}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
            <Pill dotColor={meta.color}>{task.model}</Pill>
            <span
              className={
                task.status === 'failed'
                  ? 'text-destructive'
                  : 'text-muted-foreground'
              }
            >
              {formatTaskMeta(task, position)}
            </span>
          </div>
        </div>
      </div>

      {isRunning && <ProgressBar value={task.progress} className="mt-3" />}

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusBadge status={task.status} />
          {isRunning && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums text-muted-foreground',
              )}
            >
              {Math.round(task.progress)}%
            </span>
          )}
        </div>
        <TaskActions
          status={task.status}
          onCancel={() => onCancel(task.id)}
          onRetry={() => onRetry(task.id)}
          onDownload={() => onDownload(task.id)}
          onRemove={() => onRemove(task.id)}
        />
      </div>
    </Card>
  )
}
