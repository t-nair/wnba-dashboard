import { BrowserRouter, Routes, Route } from 'react-router-dom'
import NavBar from './components/NavBar'
import TodayView from './pages/TodayView'
import StandingsPage from './pages/StandingsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import PredictPage from './pages/PredictPage'

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<TodayView />} />
        <Route path="/standings" element={<StandingsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/predict" element={<PredictPage />} />
      </Routes>
    </BrowserRouter>
  )
}
