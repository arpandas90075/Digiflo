import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'

export default function SemesterSubjects() {
  const { sem } = useParams()
  const navigate = useNavigate()
  const { isMod } = useAuth()
  const [subjects, setSubjects] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newCode, setNewCode] = useState('')
  const [copied, setCopied] = useState(null)

  const load = () => {
    supabase.from('subjects')
      .select('*, notes(count)')
      .eq('semester', Number(sem))
      .order('code')
      .then(({ data }) => { setSubjects(data ?? []); setLoading(false) })
  }
  useEffect(load, [sem])

  const addSubject = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    const { error } = await supabase.from('subjects').insert({
      name: newName.trim(), code: newCode.trim(), semester: Number(sem),
    })
    if (!error) { setNewName(''); setNewCode(''); load() }
  }

  const removeSubject = async (s) => {
    if (!confirm(`Remove "${s.name}" and ALL its materials?`)) return
    await supabase.from('subjects').delete().eq('id', s.id)
    load()
  }

  const share = async (s) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/subject/${s.id}`)
      setCopied(s.id)
      setTimeout(() => setCopied(null), 1500)
    } catch { /* clipboard unavailable */ }
  }

  const shown = subjects.filter(s =>
    s.name.toLowerCase().includes(filter.toLowerCase()) ||
    s.code.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <div className="page-head">
        <button className="btn btn-ghost back-btn" onClick={() => navigate('/')}>←</button>
        <div>
          <h2>Semester {sem} subjects</h2>
          <p className="hint">Course syllabus subjects directory.</p>
        </div>
      </div>

      <div className="toolbar clay">
        <input placeholder={`🔎 Filter Semester ${sem} subjects…`} value={filter} onChange={e => setFilter(e.target.value)} />
      </div>

      {isMod && (
        <form onSubmit={addSubject} className="subject-add clay">
          <input placeholder="Code (e.g. BCA-105)" value={newCode} onChange={e => setNewCode(e.target.value)} />
          <input placeholder="Subject name" value={newName} onChange={e => setNewName(e.target.value)} required />
          <button className="btn btn-primary">＋ Add</button>
        </form>
      )}

      {loading ? <div className="center-msg">Loading…</div>
        : shown.length === 0 ? <div className="center-msg">No subjects in this semester yet.</div>
        : <div className="subject-cards">
            {shown.map(s => (
              <div key={s.id} className="card clay subject-card">
                <Link to={`/subject/${s.id}`} className="subject-link">
                  {s.code && <span className="chip chip-subject">{s.code}</span>}
                  <h3>{s.name}</h3>
                  <p className="meta">{s.notes?.[0]?.count ?? 0} materials</p>
                </Link>
                <div className="subject-side">
                  <button className="btn btn-ghost icon-btn" onClick={() => share(s)} title="Copy link">
                    {copied === s.id ? '✓' : '🔗'}
                  </button>
                  {isMod && (
                    <button className="btn btn-danger icon-btn" onClick={() => removeSubject(s)} title="Remove subject">✕</button>
                  )}
                </div>
              </div>
            ))}
          </div>}
    </div>
  )
}
