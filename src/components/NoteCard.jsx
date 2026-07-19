import { supabase } from '../supabaseClient'
import { driveUrl, CATEGORIES } from '../config'

export default function NoteCard({ note, children, showStatus }) {
  const isLink = note.category === 'reference_link'
  const target = isLink ? note.external_url : driveUrl(note.file_path)

  const open = async () => {
    await supabase.rpc('increment_downloads', { note_id: note.id })
    window.open(target, '_blank')
  }

  return (
    <div className="card clay">
      <div className="card-top">
        {note.subjects?.code && <span className="chip chip-subject">{note.subjects.code}</span>}
        <span className="chip chip-sem">Sem {note.semester}</span>
        <span className={`chip cat-${note.category}`}>{CATEGORIES[note.category] || note.category}</span>
      </div>
      <h3>{note.title}</h3>
      {note.description && <p className="desc">{note.description}</p>}
      <p className="meta">
        by {note.profiles?.full_name || 'Unknown'} · {new Date(note.created_at).toLocaleDateString()} · {note.downloads} {isLink ? 'opens' : 'downloads'}
      </p>
      {showStatus && (
        <div className="card-bottom">
          <span className={`chip status-${note.status}`}>{note.status}</span>
          {note.status === 'rejected' && note.rejection_reason && (
            <span className="reject-reason">“{note.rejection_reason}”</span>
          )}
        </div>
      )}
      <div className="card-actions">
        {note.status === 'approved' && (
          <button className="btn btn-primary" onClick={open}>{isLink ? 'Open link' : 'Download'}</button>
        )}
        {children}
      </div>
    </div>
  )
}
