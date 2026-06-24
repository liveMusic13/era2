import type { TaskStatus } from '@/entities/generation-task'
import { Badge } from '@/shared/ui'
import { STATUS_META } from '../lib/taskDisplay'

export function StatusBadge({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status]
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}
