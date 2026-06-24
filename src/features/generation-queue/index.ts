// Public API of the generation-queue feature (no deep imports allowed).

// Lifecycle
export { QueueProvider } from './model/QueueProvider'

// Hooks (read state / actions)
export {
  useCounts,
  useVisibleTasks,
  useFilters,
  useQueueActions,
  useQueuePositions,
  useInitStatus,
  useActiveSummary,
} from './model/useQueue'

// Types
export type {
  QueueFilters,
  QueueCounts,
  StatusFilter,
  TypeFilter,
  SortOrder,
} from './model/selectors'

// UI building blocks
export { QueueStats } from './ui/QueueStats'
export { QueueToolbar } from './ui/QueueToolbar'
export { TaskRow } from './ui/TaskRow'
export { TaskCard } from './ui/TaskCard'
export { GlobalStatusBar } from './ui/GlobalStatusBar'
export { EmptyState } from './ui/states/EmptyState'
export { LoadingState } from './ui/states/LoadingState'
export { ErrorState } from './ui/states/ErrorState'
