import { useState, useEffect, useRef } from 'react'
import { useScoreboard } from '../hooks/useEspn'
import { predictWinProb, timeRemainingMins } from '../model/winProb'
import './PredictPage.css'

function WinProbBar({ homeTeam, awayTeam, homeProb, awayProb }) {
  return (
    <div className="prob-bar-wrap">
      <div className="prob-bar-labels">
        <span>{awayTeam}</span>
        <span>{homeTeam}</span>
      </div>
      <div className="prob-bar-track">
        <div className="prob-bar-away" style={{ width: `${awayProb}%` }} />
        <div className="prob-bar-home" style={{ width: `${homeProb}%` }} />
      </div>
      <div className="prob-bar-pcts">
        <span className="prob-pct">{awayProb}%</span>
        <span className="prob-pct">{homeProb}%</span>
      </div>
    </div>
  )
}

function LiveGame({ event }) {
  const comp = event.competitions?.[0]
  const [away, home] = comp?.competitors ?? []
  const awayScore = parseInt(away?.score ?? 0)
  const homeScore = parseInt(home?.score ?? 0)
  const quarter = event.status?.period ?? 4
  const clock = event.status?.displayClock ?? '0:00'
  const timeLeft = timeRemainingMins(quarter, clock)
  const { home: homeProb, away: awayProb } = predictWinProb({
    scoreDiff: homeScore - awayScore,
    timeRemaining: timeLeft,
  })

  return (
    <div className="live-game-card">
      <div className="live-game-header">
        <span className="live-dot" />
        <span className="live-game-status">Q{quarter} {clock}</span>
        <span className="live-game-score">
          {away?.team?.abbreviation} {awayScore} — {homeScore} {home?.team?.abbreviation}
        </span>
      </div>
      <WinProbBar
        awayTeam={away?.team?.abbreviation ?? '–'}
        homeTeam={home?.team?.abbreviation ?? '–'}
        awayProb={awayProb}
        homeProb={homeProb}
      />
    </div>
  )
}

function Simulator() {
  const [homeScore, setHomeScore] = useState(55)
  const [awayScore, setAwayScore] = useState(52)
  const [quarter, setQuarter] = useState(3)
  const [clock, setClock] = useState('5:00')

  const timeLeft = timeRemainingMins(quarter, clock)
  const { home: homeProb, away: awayProb } = predictWinProb({
    scoreDiff: homeScore - awayScore,
    timeRemaining: timeLeft,
  })

  return (
    <div className="simulator">
      <div className="section-label" style={{ marginBottom: 16 }}>Win Probability Simulator</div>
      <div className="sim-inputs">
        <label>
          <span>Away Score</span>
          <input type="number" value={awayScore} min={0} max={150}
            onChange={e => setAwayScore(parseInt(e.target.value) || 0)} />
        </label>
        <label>
          <span>Home Score</span>
          <input type="number" value={homeScore} min={0} max={150}
            onChange={e => setHomeScore(parseInt(e.target.value) || 0)} />
        </label>
        <label>
          <span>Quarter</span>
          <select value={quarter} onChange={e => setQuarter(parseInt(e.target.value))}>
            {[1,2,3,4].map(q => <option key={q} value={q}>Q{q}</option>)}
          </select>
        </label>
        <label>
          <span>Clock</span>
          <input type="text" value={clock} placeholder="M:SS"
            onChange={e => setClock(e.target.value)} />
        </label>
      </div>
      <WinProbBar
        awayTeam="Away"
        homeTeam="Home"
        awayProb={awayProb}
        homeProb={homeProb}
      />
      <div className="sim-note">
        {timeLeft.toFixed(1)} min remaining · score diff {homeScore - awayScore > 0 ? '+' : ''}{homeScore - awayScore}
      </div>
    </div>
  )
}

export default function PredictPage() {
  const { data, loading } = useScoreboard()
  const liveGames = (data?.events ?? []).filter(e => e.status?.type?.state === 'in')

  return (
    <div className="page">
      <div className="section-label" style={{ marginBottom: 20 }}>Win Probability</div>

      {loading && <div className="loading">loading live games...</div>}

      {!loading && liveGames.length > 0 && (
        <div className="live-games-section">
          <div className="section-label" style={{ marginBottom: 12 }}>Live Games</div>
          {liveGames.map(e => <LiveGame key={e.id} event={e} />)}
        </div>
      )}

      {!loading && <Simulator />}

      <div className="predict-footer">
        model: logistic regression trained on wehoop 2021–2024 WNBA data · inputs: score differential, time remaining, home advantage · client-side inference only
      </div>
    </div>
  )
}
