import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'

export default function Admin() {
  const { user } = useAuth()
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useState([])
  const [codes, setCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  const load = () => {
    setLoading(true)
    if (tab === 'users') {
      supabase.from('profiles').select('*').order('created_at')
        .then(({ data }) => { setUsers(data ?? []); setLoading(false) })
    } else {
      supabase.from('role_codes').select('*').order('role')
        .then(({ data }) => { setCodes(data ?? []); setLoading(false) })
    }
  }
  useEffect(load, [tab])

  const setRole = async (id, role) => {
    await supabase.from('profiles').update({ role }).eq('id', id)
    load()
  }

  const saveCode = async (role, code) => {
    await supabase.from('role_codes').update({ code }).eq('role', role)
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <div className="center-msg">Loading…</div>

  return (
    <div>
      <h2 className="page-title">Admin dashboard</h2>
      <div className="tabs">
        {['users', 'role codes'].map(t => (
          <button key={t} className={tab === t ? 'tab clay active' : 'tab clay'} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'users' ? (
        <div className="table-wrap clay">
          <table className="user-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.full_name || '—'}</td>
                  <td>{u.email}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    {u.id === user.id ? (
                      <span className={`role-badge role-${u.role}`}>{u.role} (you)</span>
                    ) : (
                      <select value={u.role} onChange={e => setRole(u.id, e.target.value)}>
                        <option value="student">student</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="subjects-panel clay">
          <p className="hint">Share these passes to grant roles. Change them any time.</p>
          {codes.map(c => (
            <CodeRow key={c.role} row={c} onSave={saveCode} />
          ))}
          {saved && <p className="ok-msg">Saved ✓</p>}
        </div>
      )}
    </div>
  )
}

function CodeRow({ row, onSave }) {
  const [val, setVal] = useState(row.code)
  return (
    <div className="code-row">
      <span className={`role-badge role-${row.role}`}>{row.role}</span>
      <input value={val} onChange={e => setVal(e.target.value)} />
      <button className="btn btn-primary" onClick={() => onSave(row.role, val)}>Save</button>
    </div>
  )
}
