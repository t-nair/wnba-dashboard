import { useState, useEffect, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
} from '@tanstack/react-table'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import './AnalyticsPage.css'

// Vercel proxy endpoint — falls back to direct fetch in dev
const PROXY = import.meta.env.VITE_ANALYTICS_PROXY ?? '/api/analytics'

// Static fallback data so the page is never empty
const FALLBACK = [
  { team: 'LVA', efg: 53.2, ts: 57.8, pace: 91.4, ortg: 108.3, drtg: 100.1, net: 8.2, trend: [6, 7, 8, 9, 8] },
  { team: 'NYL', efg: 52.1, ts: 56.9, pace: 89.7, ortg: 106.1, drtg: 99.4, net: 6.7, trend: [5, 6, 7, 6, 7] },
  { team: 'SEA', efg: 51.8, ts: 55.7, pace: 90.2, ortg: 104.8, drtg: 100.2, net: 4.6, trend: [3, 4, 5, 4, 5] },
  { team: 'MIN', efg: 50.9, ts: 55.1, pace: 88.9, ortg: 103.5, drtg: 100.8, net: 2.7, trend: [1, 2, 3, 3, 3] },
  { team: 'CHI', efg: 50.4, ts: 54.3, pace: 87.6, ortg: 102.1, drtg: 101.5, net: 0.6, trend: [2, 1, 0, 1, 1] },
  { team: 'ATL', efg: 49.7, ts: 53.8, pace: 91.1, ortg: 100.9, drtg: 102.3, net: -1.4, trend: [0, -1, -1, -2, -1] },
  { team: 'CON', efg: 49.3, ts: 53.2, pace: 86.5, ortg: 100.2, drtg: 102.9, net: -2.7, trend: [-2, -3, -3, -2, -3] },
  { team: 'PHO', efg: 48.8, ts: 52.7, pace: 92.3, ortg: 99.4, drtg: 104.1, net: -4.7, trend: [-3, -4, -5, -4, -5] },
  { team: 'WAS', efg: 48.1, ts: 52.0, pace: 89.4, ortg: 98.6, drtg: 105.2, net: -6.6, trend: [-5, -6, -7, -6, -7] },
  { team: 'DAL', efg: 47.5, ts: 51.4, pace: 90.8, ortg: 97.3, drtg: 106.8, net: -9.5, trend: [-7, -8, -9, -10, -10] },
  { team: 'IND', efg: 47.0, ts: 50.9, pace: 88.1, ortg: 96.8, drtg: 107.5, net: -10.7, trend: [-9, -10, -11, -11, -11] },
  { team: 'LA',  efg: 46.2, ts: 50.1, pace: 87.3, ortg: 95.9, drtg: 108.4, net: -12.5, trend: [-10, -11, -12, -13, -13] },
]

function Sparkline({ data }) {
  const pts = data.map((v, i) => ({ v }))
  const color = data[data.length - 1] >= 0 ? 'var(--accent)' : 'var(--live)'
  return (
    <ResponsiveContainer width={60} height={24}>
      <LineChart data={pts}>
        <Line type="monotone" dataKey="v" dot={false} stroke={color} strokeWidth={1.5} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export default function AnalyticsPage() {
  const [rows, setRows] = useState(FALLBACK)
  const [loading, setLoading] = useState(true)
  const [usingFallback, setUsingFallback] = useState(false)
  const [sorting, setSorting] = useState([{ id: 'net', desc: true }])

  useEffect(() => {
    fetch(PROXY)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json() })
      .then(json => {
        if (Array.isArray(json) && json.length > 0) setRows(json)
        else setUsingFallback(true)
      })
      .catch(() => setUsingFallback(true))
      .finally(() => setLoading(false))
  }, [])

  const columns = useMemo(() => [
    { accessorKey: 'team', header: 'Team', cell: i => <strong>{i.getValue()}</strong> },
    { accessorKey: 'efg',  header: 'eFG%',  cell: i => i.getValue().toFixed(1) },
    { accessorKey: 'ts',   header: 'TS%',   cell: i => i.getValue().toFixed(1) },
    { accessorKey: 'pace', header: 'Pace',  cell: i => i.getValue().toFixed(1) },
    { accessorKey: 'ortg', header: 'ORTG',  cell: i => i.getValue().toFixed(1) },
    { accessorKey: 'drtg', header: 'DRTG',  cell: i => i.getValue().toFixed(1) },
    {
      accessorKey: 'net',
      header: 'Net Rtg',
      cell: i => {
        const v = i.getValue()
        return <span className={v >= 0 ? 'positive' : 'negative'}>{v > 0 ? '+' : ''}{v.toFixed(1)}</span>
      },
    },
    {
      accessorKey: 'trend',
      header: 'Trend',
      enableSorting: false,
      cell: i => <Sparkline data={i.getValue()} />,
    },
  ], [])

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="page">
      <div className="analytics-header">
        <div className="section-label">Team Advanced Analytics</div>
        {usingFallback && (
          <span className="fallback-note">showing cached data · live proxy unavailable</span>
        )}
      </div>
      {loading ? (
        <div className="loading">loading analytics...</div>
      ) : (
        <div className="analytics-table-wrap">
          <table>
            <thead>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id}>
                  {hg.headers.map(h => (
                    <th
                      key={h.id}
                      onClick={h.column.getCanSort() ? h.column.getToggleSortingHandler() : undefined}
                      className={h.column.getCanSort() ? 'sortable' : ''}
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {h.column.getIsSorted() === 'asc' ? ' ↑' : h.column.getIsSorted() === 'desc' ? ' ↓' : ''}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="analytics-footer">
        eFG% = (FG + 0.5×3P) / FGA · TS% = PTS / (2×(FGA + 0.44×FTA)) · Pace = possessions per 40 min · ORTG/DRTG = points per 100 possessions
      </div>
    </div>
  )
}
