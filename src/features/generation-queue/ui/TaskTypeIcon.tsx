import { Image, MessageSquare, Music, Play, type LucideIcon } from 'lucide-react'
import type { GenType } from '@/entities/generation-task'
import { cn } from '@/shared/lib'

const ICON_BY_TYPE: Record<GenType, LucideIcon> = {
  text: MessageSquare,
  image: Image,
  video: Play,
  audio: Music,
}

export interface TaskTypeIconProps {
  type: GenType
  className?: string
}

/** Rounded tile with the type glyph — placeholder for image/video previews. */
export function TaskTypeIcon({ type, className }: TaskTypeIconProps) {
  const Icon = ICON_BY_TYPE[type]
  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary',
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  )
}
