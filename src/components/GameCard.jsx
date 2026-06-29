import './GameCard.css'

function formatTime(utcString) {
  return new Date(utcString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export default function GameCard({ event }) {
  const status = event.status?.type?.state // 'pre' | 'in' | 'post'
  const comp = event.competitions?.[0]
  if (!comp) return null

  const [away, home] = comp.competitors ?? []
  const awayScore = away?.score ?? '–'
  const homeScore = home?.score ?? '–'
  const awayName = away?.team?.abbreviation ?? '???'
  const homeName = home?.team?.abbreviation ?? '???'
  const awayWinner = away?.winner
  const homeWinner = home?.winner
  const clock = event.status?.displayClock
  const period = event.status?.period
  const startTime = comp.date

  return (
    <div className={`game-card game-card--${status}`}>
      {status === 'in' && (
        <div className="game-card__live-row">
          <span className="live-dot" />
          <span className="game-card__period">Q{period} {clock}</span>
        </div>
      )}
      {status === 'post' && (
        <div className="game-card__status-label">FINAL</div>
      )}
      {status === 'pre' && (
        <div className="game-card__status-label">{formatTime(startTime)}</div>
      )}

      <div className="game-card__teams">
        <div className="game-card__team">
          <span className={`game-card__abbr ${status === 'post' && awayWinner ? 'winner' : ''}`}>
            {awayName}
          </span>
          {status !== 'pre' && (
            <span className={`game-card__score ${status === 'post' && awayWinner ? 'winner' : ''}`}>
              {awayScore}
            </span>
          )}
        </div>
        <div className="game-card__team">
          <span className={`game-card__abbr ${status === 'post' && homeWinner ? 'winner' : ''}`}>
            {homeName}
          </span>
          {status !== 'pre' && (
            <span className={`game-card__score ${status === 'post' && homeWinner ? 'winner' : ''}`}>
              {homeScore}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
