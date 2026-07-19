import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'
import NoteCard from '../components/NoteCard'
import { SCRIPT_URL, driveUrl } from '../config'

export default function Moderation() {
  const { session } = useAuth()
  const [tab, setTab] = useState('pending')
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    supabase.from('notes')
      .select('*, profiles(full_name), subjects(name, code, semester)')
      .eq('status', tab)
      .order('created_at', { ascending: true })
      .then(({ data }) => { setNotes(data ?? []); setLoading(false) })
  }
  useEffect(load, [tab])

  const setStatus = async (note, status) => {
    let reason = null
    if (status === 'rejected') {
      reason = prompt('Reason for rejection (shown to the uploader):') || 'Not specified'
    }
    await supabase.from('notes').update({ status, rejection_reason: reason }).eq('id', note.id)
    load()
  }

  const removeNote = async (note) => {
    if (!confirm(`Permanently delete "${note.title}"?`)) return
    if (note.file_path) {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'delete', token: session.access_token, fileId: note.file_path }),
      })
    }
    await supabase.from('notes').delete().eq('id', note.id)
    load()
  }

  return (
    <div>
      <h2 className="page-title">Moderation</h2>
      <p className="hint" style={{ marginBottom: 14 }}>Subjects are managed inside each semester page (＋ Add / ✕ buttons).</p>
      <div className="tabs">
        {['pending', 'approved', 'rejected'].map(t => (
          <button key={t} className={tab === t ? 'tab clay active' : 'tab clay'} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {loading ? <div className="center-msg">Loading…</div>
        : notes.length === 0 ? <div className="center-msg">Nothing here.</div>
        : <div className="grid">
            {notes.map(n => (
              <NoteCard key={n.id} note={n} showStatus>
                {n.status !== 'approved' && <button className="btn btn-primary" onClick={() => setStatus(n, 'approved')}>Approve</button>}
                {n.status !== 'rejected' && <button className="btn btn-warn" onClick={() => setStatus(n, 'rejected')}>Reject</button>}
                <button className="btn btn-danger" onClick={() => removeNote(n)}>Delete</button>
                {(n.external_url || n.file_path) && (
                  <a className="btn btn-ghost" href={n.category === 'reference_link' ? n.external_url : driveUrl(n.file_path)} target="_blank" rel="noreferrer">View</a>
                )}
              </NoteCard>
            ))}
          </div>}
    </div>
  )
}
