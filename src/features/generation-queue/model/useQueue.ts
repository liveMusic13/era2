import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useQueueStore } from './queueStore'
import {
  selectActiveCount,
  selectActiveTasks,
  selectAverageProgress,
  selectCounts,
  selectQueuePositions,
  selectVisibleTasks,
} from './selectors'

/** Init lifecycle (idle/loading/ready/error). */
export const useInitStatus = () => useQueueStore((s) => s.init)

/** Current filter/sort/search state. */
export const useFilters = () => useQueueStore((s) => s.filters)

/** The four header counters — recomputed only when tasks change. */
export function useCounts() {
  const tasks = useQueueStore((s) => s.tasks)
  return useMemo(() => selectCounts(tasks), [tasks])
}

/** Tasks after status/type filter + search + sort. */
export function useVisibleTasks() {
  const tasks = useQueueStore((s) => s.tasks)
  const filters = useQueueStore((s) => s.filters)
  return useMemo(() => selectVisibleTasks(tasks, filters), [tasks, filters])
}

/** Map of queued task id -> FIFO position, for rendering all rows at once. */
export function useQueuePositions() {
  const tasks = useQueueStore((s) => s.tasks)
  return useMemo(() => selectQueuePositions(tasks), [tasks])
}

/** Aggregated summary for the global floating status bar. */
export function useActiveSummary() {
  const tasks = useQueueStore((s) => s.tasks)
  return useMemo(
    () => ({
      activeCount: selectActiveCount(tasks),
      avgProgress: selectAverageProgress(tasks),
      tasks: selectActiveTasks(tasks),
    }),
    [tasks],
  )
}

/** Stable bag of user actions (no re-render on unrelated state changes). */
export function useQueueActions() {
  return useQueueStore(
    useShallow((s) => ({
      initialize: s.initialize,
      setFilters: s.setFilters,
      enqueue: s.enqueue,
      cancel: s.cancel,
      retry: s.retry,
      remove: s.remove,
      clearDone: s.clearDone,
    })),
  )
}
