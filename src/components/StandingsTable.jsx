import { useStandings } from '../hooks/useEspn'
import './StandingsTable.css'

function parseStandings(data) {
  if (!data?.children) return { east: [], west: [] }
  const result = { east: [], west: [] }
  for (const conf of data.children) {
    const name = conf.name?.toLowerCase() ?? ''
    const key = name.includes('east') ? 'east' : 'west'
    result[key] = (conf.standings?.entries ?? []).map(e => {
      const stats = {}
      for (const s of e.stats ?? []) stats[s.name] = s.displayValue
      const pct = parseFloat(stats['winPercent'])
      return {
        name: e.team?.abbreviation ?? e.team?.shortDisplayName ?? '???',
        wins: stats['wins'] ?? '–',
        losses: stats['losses'] ?? '–',
        pct: isNaN(pct) ? '–' : pct.toFixed(3).replace(/^0/, ''),
        last10: stats['Last Ten Games'] ?? '–',
        home: stats['Home'] ?? '–',
        away: stats['Road'] ?? '–',
        streak: stats['streak'] ?? '–',
      }
    })
  }
  return result
}

function ConferenceTable({ teams, label }) {
  return (
    <div>
      <div className="section-label">{label}</div>
      <table>
        <thead>
          <tr>
            <th>Team</th>
            <th>W</th>
            <th>L</th>
            <th>PCT</th>
            <th>Last 10</th>
            <th>Home</th>
            <th>Away</th>
            <th>Streak</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((t, i) => (
            <tr key={i}>
              <td>{t.name}</td>
              <td>{t.wins}</td>
              <td>{t.losses}</td>
              <td>{t.pct}</td>
              <td>{t.last10}</td>
              <td>{t.home}</td>
              <td>{t.away}</td>
              <td>{t.streak}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function StandingsTable({ compact = false }) {
  const { data, loading, error } = useStandings()

  if (loading) return <div className="loading">loading standings...</div>
  if (error) return <div className="error-msg">error: {error}</div>

  const { east, west } = parseStandings(data)

  if (compact) {
    const top5east = east.slice(0, 5)
    const top5west = west.slice(0, 5)
    return (
      <div className="standings-compact">
        <ConferenceTable teams={top5east} label="Eastern Conference" />
        <ConferenceTable teams={top5west} label="Western Conference" />
      </div>
    )
  }

  return (
    <div className="standings-full">
      <ConferenceTable teams={east} label="Eastern Conference" />
      <ConferenceTable teams={west} label="Western Conference" />
    </div>
  )
}
