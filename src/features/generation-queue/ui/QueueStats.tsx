import { Card } from '@/shared/ui'
import type { QueueCounts } from '../model/selectors'
import { STATUS_META } from '../lib/taskDisplay'

export interface QueueStatsProps {
  counts: QueueCounts
}

const ITEMS = [
  { key: 'queued', label: STATUS_META.queued.label, color: STATUS_META.queued.color },
  { key: 'running', label: STATUS_META.running.label, color: STATUS_META.running.color },
  { key: 'done', label: STATUS_META.done.label, color: STATUS_META.done.color },
  { key: 'failed', label: STATUS_META.failed.label, color: STATUS_META.failed.color },
] as const

/** The four header counters. Grid is 2×2 on mobile, 1×4 from tablet up. */
export function QueueStats({ counts }: QueueStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {ITEMS.map((item) => (
        <Card key={item.key} className="p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
            {counts[item.key]}
          </div>
        </Card>
      ))}
    </div>
  )
}
