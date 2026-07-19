import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { SEMESTERS } from '../config'

export default function Semesters() {
  const [search, setSearch] = useState('')
  const [counts, setCounts] = useState({})

  useEffect(() => {
    supabase.from('subjects').select('semester').then(({ data }) => {
      const c = {}
      for (const row of data ?? []) c[row.semester] = (c[row.semester] || 0) + 1
      setCounts(c)
    })
  }, [])

  const shown = SEMESTERS.filter(s => `sem ${s}`.includes(search.toLowerCase().trim()) || search === '')

  return (
    <div>
      <div className="hero">
        <h1>Academic Semesters</h1>
        <p>Pick a semester to browse its subjects and study material.</p>
      </div>
      <div className="toolbar clay">
        <input placeholder="🔎 Search semesters… (e.g. 'sem 1')" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="grid sem-grid">
        {shown.map(s => (
          <Link key={s} to={`/sem/${s}`} className="card clay sem-card">
            <span className="sem-circle">S{s}</span>
            <h3>SEM {s}</h3>
            <p className="meta">{counts[s] || 0} subject{(counts[s] || 0) === 1 ? '' : 's'}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
