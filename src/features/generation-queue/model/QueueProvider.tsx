import { useEffect, type ReactNode } from 'react'
import { useQueueStore } from './queueStore'

/**
 * Owns the queue lifecycle: kicks off init (seed/restore) and runs the
 * engine while mounted, cleaning up its timers on unmount. State itself
 * lives in the global Zustand store, so this only drives side-effects —
 * mount it once near the app root (above both the page and the status bar).
 */
export function QueueProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const { initialize, startEngine, stopEngine } = useQueueStore.getState()
    void initialize()
    startEngine()
    return () => stopEngine()
  }, [])

  return <>{children}</>
}
