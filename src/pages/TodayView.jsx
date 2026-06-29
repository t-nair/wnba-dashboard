import { useScoreboard } from '../hooks/useEspn'
import GameCard from '../components/GameCard'
import StandingsTable from '../components/StandingsTable'
import { Link } from 'react-router-dom'
import './TodayView.css'

export default function TodayView() {
  const { data, loading, error } = useScoreboard()

  const events = data?.events ?? []
  const today = new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="page">
      <div className="today-header">
        <span className="today-date">{today}</span>
        {events.some(e => e.status?.type?.state === 'in') && (
          <span className="today-live"><span className="live-dot" />live</span>
        )}
      </div>

      <div className="section-label" style={{ marginBottom: 12 }}>Scoreboard</div>
      {loading && <div className="loading">loading scoreboard...</div>}
      {error && <div className="error-msg">espn api error: {error}</div>}
      {!loading && !error && events.length === 0 && (
        <div className="loading">no games scheduled today</div>
      )}
      {!loading && events.length > 0 && (
        <div className="scoreboard-strip">
          {events.map(e => <GameCard key={e.id} event={e} />)}
        </div>
      )}

      <div className="standings-section">
        <div className="standings-section-header">
          <div className="section-label">Standings</div>
          <Link to="/standings" className="standings-link">full table →</Link>
        </div>
        <StandingsTable compact />
      </div>
    </div>
  )
}
