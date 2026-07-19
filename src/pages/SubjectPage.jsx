import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'
import NoteCard from '../components/NoteCard'
import { CATEGORIES } from '../config'

const TAB_ICONS = { notes: '📝', pyq: '📄', reference_book: '📚', reference_link: '🔗' }

export default function SubjectPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [subject, setSubject] = useState(null)
  const [tab, setTab] = useState('notes')
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('subjects').select('*').eq('id', id).single()
      .then(({ data }) => setSubject(data))
  }, [id])

  useEffect(() => {
    setLoading(true)
    supabase.from('notes')
      .select('*, profiles(full_name), subjects(name, code, semester)')
      .eq('subject_id', id)
      .eq('category', tab)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setItems(data ?? []); setLoading(false) })
  }, [id, tab])

  const shown = items.filter(n =>
    n.title.toLowerCase().includes(filter.toLowerCase()) ||
    (n.description || '').toLowerCase().includes(filter.toLowerCase())
  )

  if (!subject) return <div className="center-msg">Loading…</div>

  return (
    <div className="subject-page">
      <div className="page-head">
        <button className="btn btn-ghost back-btn" onClick={() => navigate(`/sem/${subject.semester}`)}>←</button>
        <div>
          <h2>{subject.name}</h2>
          <p className="hint">{subject.code ? `${subject.code} · ` : ''}Semester {subject.semester}</p>
        </div>
      </div>

      <div className="tabs">
        {Object.entries(CATEGORIES).map(([k, v]) => (
          <button key={k} className={tab === k ? 'tab clay active' : 'tab clay'} onClick={() => setTab(k)}>
            {TAB_ICONS[k]} {v}
          </button>
        ))}
      </div>

      <div className="toolbar clay">
        <input placeholder="🔎 Filter content…" value={filter} onChange={e => setFilter(e.target.value)} />
      </div>

      {loading ? <div className="center-msg">Loading…</div>
        : shown.length === 0 ? (
          <div className="center-msg">
            No materials here yet.<br />
            <span className="hint">Hit the ＋ button to add the first one!</span>
          </div>
        )
        : <div className="grid">{shown.map(n => <NoteCard key={n.id} note={n} />)}</div>}

      <Link
        to={user ? `/upload?subject=${id}&category=${tab}` : '/auth'}
        className="fab clay" title="Upload here"
      >＋</Link>
    </div>
  )
}
