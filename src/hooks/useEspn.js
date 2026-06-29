import { useState, useEffect, useRef } from 'react'

const ESPN_BASE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/wnba'
const ESPN_V2 = 'https://site.api.espn.com/apis/v2/sports/basketball/wnba'

function isGameWindow() {
  const h = new Date().getHours()
  return h >= 10 && h <= 23
}

export function useScoreboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const timerRef = useRef(null)

  async function fetchScores() {
    try {
      const res = await fetch(`${ESPN_BASE}/scoreboard`)
      if (!res.ok) throw new Error(`ESPN API ${res.status}`)
      const json = await res.json()
      setData(json)
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchScores()
    const interval = isGameWindow() ? 30000 : 300000
    timerRef.current = setInterval(fetchScores, interval)
    return () => clearInterval(timerRef.current)
  }, [])

  return { data, loading, error }
}

export function useStandings() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${ESPN_V2}/standings`)
      .then(r => { if (!r.ok) throw new Error(`ESPN ${r.status}`); return r.json() })
      .then(json => { setData(json); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  return { data, loading, error }
}
