import type { GenType, TaskStatus } from '@/entities/generation-task'
import type { BadgeTone } from '@/shared/ui'

export interface StatusMeta {
  label: string
  tone: BadgeTone
  /** CSS color (token var) for dots / progress accents. */
  color: string
}

export const STATUS_META: Record<TaskStatus, StatusMeta> = {
  queued: {
    label: 'В очереди',
    tone: 'neutral',
    color: 'var(--color-status-queued)',
  },
  running: {
    label: 'Идёт',
    tone: 'primary',
    color: 'var(--color-status-running)',
  },
  done: { label: 'Готово', tone: 'success', color: 'var(--color-status-done)' },
  failed: {
    label: 'Ошибка',
    tone: 'destructive',
    color: 'var(--color-status-failed)',
  },
  canceled: {
    label: 'Отменено',
    tone: 'muted',
    color: 'var(--color-status-canceled)',
  },
}

export const TYPE_LABEL: Record<GenType, string> = {
  text: 'Текст',
  image: 'Изображение',
  video: 'Видео',
  audio: 'Аудио',
}
