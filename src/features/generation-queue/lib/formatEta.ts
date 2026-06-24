import type { GenerationTask } from '@/entities/generation-task'

/** "30 сек" · "2 мин" · "1 мин 5 сек". Abbreviations sidestep RU plurals. */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  if (total < 60) return `${total} сек`
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return rest ? `${minutes} мин ${rest} сек` : `${minutes} мин`
}

/** Estimated time, e.g. "≈ 30 сек". */
export function formatEta(seconds: number): string {
  return `≈ ${formatDuration(seconds)}`
}

/** Credit cost, e.g. "80 cr". */
export function formatCredits(credits: number): string {
  return `${credits} cr`
}

/** Actual run time of a finished task, e.g. "готово за 12 сек". */
export function formatCompletedIn(task: GenerationTask): string | null {
  if (task.startedAt == null || task.finishedAt == null) return null
  const seconds = (task.finishedAt - task.startedAt) / 1000
  return `готово за ${formatDuration(seconds)}`
}

/**
 * Status-aware meta line shown next to the model pill.
 * @param position FIFO position for queued tasks (1-based), ignored otherwise.
 */
export function formatTaskMeta(task: GenerationTask, position = 0): string {
  switch (task.status) {
    case 'queued':
      return `позиция ${position} в очереди · ${formatCredits(task.credits)}`
    case 'running':
      return `${formatEta(task.etaSec)} · ${formatCredits(task.credits)}`
    case 'done':
      return `${formatCompletedIn(task) ?? 'Готово'} · ${formatCredits(task.credits)}`
    case 'failed':
      return task.error ?? 'Ошибка'
    case 'canceled':
      return task.error ?? 'отменено пользователем'
  }
}
