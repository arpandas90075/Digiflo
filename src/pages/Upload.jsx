import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'
import { SCRIPT_URL, MAX_FILE_MB, CATEGORIES, SEMESTERS } from '../config'

const toBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result.split(',')[1])
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export default function Upload() {
  const { user, session } = useAuth()
  const [params] = useSearchParams()
  const [subjects, setSubjects] = useState([])
  const [semester, setSemester] = useState(1)
  const [subjectId, setSubjectId] = useState('')
  const [category, setCategory] = useState(params.get('category') || 'notes')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState(null)
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const isLink = category === 'reference_link'

  useEffect(() => {
    supabase.from('subjects').select('*').order('semester').order('code')
      .then(({ data }) => {
        const all = data ?? []
        setSubjects(all)
        const pre = params.get('subject')
        const match = pre && all.find(s => s.id === pre)
        if (match) { setSemester(match.semester); setSubjectId(match.id) }
        else {
          const first = all.find(s => s.semester === 1) || all[0]
          if (first) { setSemester(first.semester); setSubjectId(first.id) }
        }
      })
  }, [])

  const semSubjects = subjects.filter(s => s.semester === Number(semester))

  const changeSem = (s) => {
    setSemester(Number(s))
    const first = subjects.find(x => x.semester === Number(s))
    setSubjectId(first ? first.id : '')
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      if (!subjectId) throw new Error('Pick a subject — ask a mod to add one for this semester.')
      let filePath = null, fileName = null
      if (!isLink) {
        if (!file) throw new Error('Choose a file.')
        if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`File is too big — max ${MAX_FILE_MB} MB.`)
        const data = await toBase64(file)
        const res = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'upload', token: session.access_token,
            filename: file.name, mimeType: file.type || 'application/octet-stream', data,
          }),
        })
        const result = await res.json()
        if (result.error) throw new Error(result.error)
        filePath = result.id
        fileName = file.name
      }

      const { error: insErr } = await supabase.from('notes').insert({
        title, description,
        subject_id: subjectId,
        semester: Number(semester),
        category,
        file_path: filePath,
        file_name: fileName,
        external_url: isLink ? link : null,
        uploader_id: user.id,
      })
      if (insErr) throw new Error(insErr.message)
      navigate('/my-notes')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="auth-box clay">
      <h2>Upload material</h2>
      <p className="hint">Goes live once a moderator approves it. Files max {MAX_FILE_MB} MB.</p>
      <form onSubmit={submit}>
        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <div className="form-row">
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={semester} onChange={e => changeSem(e.target.value)}>
            {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
        </div>
        <select value={subjectId} onChange={e => setSubjectId(e.target.value)} required>
          {semSubjects.length === 0 && <option value="">No subjects in this semester yet</option>}
          {semSubjects.map(s => (
            <option key={s.id} value={s.id}>{s.code ? `${s.code} — ` : ''}{s.name}</option>
          ))}
        </select>
        <textarea placeholder="Short description" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
        {isLink ? (
          <input type="url" placeholder="https:// paste the reference link" value={link} onChange={e => setLink(e.target.value)} required />
        ) : (
          <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.png,.jpg,.jpeg,.zip" onChange={e => setFile(e.target.files[0])} required />
        )}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Uploading…' : 'Submit for review'}</button>
      </form>
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}
