import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui'

/**
 * Minimal stand-in screen (the spec doesn't require building chat). It only
 * exists so the global status bar can be seen floating over a non-queue page.
 */
export function HomePage() {
  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Создавайте с ИИ
      </h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Это заглушка экрана чата. Глобальный индикатор генераций виден поверх
        любого экрана, пока есть активные задачи.
      </p>
      <Link to="/queue" className="mt-6">
        <Button>Открыть очередь</Button>
      </Link>
    </div>
  )
}
