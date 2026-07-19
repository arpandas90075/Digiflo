import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'
import NoteCard from '../components/NoteCard'
import { SCRIPT_URL } from '../config'

export default function MyNotes() {
  const { user, session } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    supabase.from('notes')
      .select('*, profiles(full_name), subjects(name, code, semester)')
      .eq('uploader_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setNotes(data ?? []); setLoading(false) })
  }
  useEffect(load, [user.id])

  const remove = async (note) => {
    if (!confirm(`Delete "${note.title}"?`)) return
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
      <h2 className="page-title">My uploads</h2>
      {loading ? <div className="center-msg">Loading…</div>
        : notes.length === 0 ? <div className="center-msg">You haven't uploaded anything yet.</div>
        : <div className="grid">
            {notes.map(n => (
              <NoteCard key={n.id} note={n} showStatus>
                <button className="btn btn-danger" onClick={() => remove(n)}>Delete</button>
              </NoteCard>
            ))}
          </div>}
    </div>
  )
}
