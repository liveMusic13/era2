import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { GlobalStatusBar, QueueProvider } from '@/features/generation-queue'
import { Header } from '@/widgets/header'
import { QueuePage } from '@/pages/QueuePage'
import { HomePage } from '@/pages/HomePage'

function App() {
  return (
    <BrowserRouter>
      {/* Owns queue init + engine lifecycle; wraps both routes and the
          globally-mounted status bar so they share one store. */}
      <QueueProvider>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="*" element={<Navigate to="/queue" replace />} />
        </Routes>
        <GlobalStatusBar />
      </QueueProvider>
    </BrowserRouter>
  )
}

export default App
