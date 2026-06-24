import { create } from 'zustand'
import { createSeedTasks, type GenerationTask } from '@/entities/generation-task'
import {
  initialQueueState,
  queueReducer,
  type QueueAction,
  type QueueState,
} from './queueReducer'
import { createQueueEngine, type QueueEngine } from './queueEngine'
import { type QueueFilters, defaultFilters } from './selectors'
import { loadTasks, saveTasksThrottled } from './persistence'

/** Emulated chance that seed initialization fails (shows the error state). */
const INIT_FAIL_CHANCE = 0.12
/** Emulated network/IO delay for the initial load. */
const INIT_DELAY_MS = 600

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export interface QueueStore extends QueueState {
  filters: QueueFilters

  /** Load the seed (or restore from storage) with delay + possible failure. */
  initialize: () => Promise<void>
  setFilters: (patch: Partial<QueueFilters>) => void

  startEngine: () => void
  stopEngine: () => void

  enqueue: (task: GenerationTask) => void
  cancel: (id: string) => void
  retry: (id: string) => void
  remove: (id: string) => void
  clearDone: () => void
}

let engine: QueueEngine | null = null

export const useQueueStore = create<QueueStore>((set, get) => {
  const dispatch = (action: QueueAction) =>
    set((state) => queueReducer(state, action))

  return {
    ...initialQueueState,
    filters: defaultFilters,

    initialize: async () => {
      if (get().init === 'loading') return
      dispatch({ type: 'init/start' })
      await delay(INIT_DELAY_MS)

      if (Math.random() < INIT_FAIL_CHANCE) {
        dispatch({ type: 'init/error' })
        return
      }

      const stored = loadTasks()
      if (stored) {
        // running -> queued normalization happens inside the reducer
        dispatch({ type: 'tasks/hydrate', tasks: stored })
      } else {
        dispatch({ type: 'init/success', tasks: createSeedTasks() })
      }
    },

    setFilters: (patch) =>
      set((state) => ({ filters: { ...state.filters, ...patch } })),

    startEngine: () => {
      if (!engine) {
        engine = createQueueEngine({
          getTasks: () => get().tasks,
          start: (id) => dispatch({ type: 'task/start', id, at: Date.now() }),
          progress: (id, value) =>
            dispatch({ type: 'task/progress', id, progress: value }),
          complete: (id) =>
            dispatch({ type: 'task/complete', id, at: Date.now() }),
          fail: (id, error) =>
            dispatch({ type: 'task/fail', id, error, at: Date.now() }),
        })
      }
      engine.start()
    },
    stopEngine: () => engine?.stop(),

    enqueue: (task) => dispatch({ type: 'task/enqueue', task }),
    cancel: (id) => dispatch({ type: 'task/cancel', id, at: Date.now() }),
    retry: (id) => dispatch({ type: 'task/retry', id, at: Date.now() }),
    remove: (id) => dispatch({ type: 'task/remove', id }),
    clearDone: () => dispatch({ type: 'tasks/clearDone' }),
  }
})

// Persist tasks (throttled) whenever they change — single writer, single store.
useQueueStore.subscribe((state, prev) => {
  if (state.tasks !== prev.tasks) saveTasksThrottled(state.tasks)
})
