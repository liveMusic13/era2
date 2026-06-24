import {
  EmptyState,
  ErrorState,
  LoadingState,
  QueueStats,
  QueueToolbar,
  TaskCard,
  TaskRow,
  useCounts,
  useFilters,
  useInitStatus,
  useQueueActions,
  useQueuePositions,
  useVisibleTasks,
} from '@/features/generation-queue'
import { Button } from '@/shared/ui'
import { useMediaQuery } from '@/shared/lib'

/** Full "Очередь генераций" screen: stats + toolbar + adaptive task list. */
export function GenerationQueue() {
  const init = useInitStatus()
  const counts = useCounts()
  const filters = useFilters()
  const visible = useVisibleTasks()
  const positions = useQueuePositions()
  const actions = useQueueActions()
  const isWide = useMediaQuery('(min-width: 640px)')

  // Download is a stub — there is no real backend.
  const handleDownload = (id: string) => console.info('download', id)

  function renderBody() {
    if (init === 'idle' || init === 'loading') return <LoadingState />
    if (init === 'error') return <ErrorState onRetry={actions.initialize} />
    if (counts.total === 0) return <EmptyState variant="empty" />
    if (visible.length === 0) return <EmptyState variant="filtered" />

    return (
      <div className="space-y-3">
        {visible.map((task) =>
          isWide ? (
            <TaskRow
              key={task.id}
              task={task}
              position={positions[task.id] ?? 0}
              onCancel={actions.cancel}
              onRetry={actions.retry}
              onDownload={handleDownload}
              onRemove={actions.remove}
            />
          ) : (
            <TaskCard
              key={task.id}
              task={task}
              position={positions[task.id] ?? 0}
              onCancel={actions.cancel}
              onRetry={actions.retry}
              onDownload={handleDownload}
              onRemove={actions.remove}
            />
          ),
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Очередь генераций
          </h1>
          <p className="mt-1 text-muted-foreground">
            Все ваши задачи в реальном времени
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={actions.clearDone}
          disabled={counts.done === 0}
          className="shrink-0"
        >
          Очистить готовые
        </Button>
      </header>

      <div className="mt-6">
        <QueueStats counts={counts} />
      </div>

      <div className="mt-5">
        <QueueToolbar filters={filters} onChange={actions.setFilters} />
      </div>

      <div className="mt-5">{renderBody()}</div>
    </div>
  )
}
