import StandingsTable from '../components/StandingsTable'

export default function StandingsPage() {
  return (
    <div className="page">
      <div className="section-label" style={{ marginBottom: 20 }}>Conference Standings</div>
      <StandingsTable />
    </div>
  )
}
