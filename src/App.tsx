import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import HistoryPage from './pages/HistoryPage'
import HomePage from './pages/HomePage'
import SessionPage from './pages/SessionPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/session/:presetId" element={<SessionPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
