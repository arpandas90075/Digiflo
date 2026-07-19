import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../AuthContext'

export default function RoleCode() {
  const { role, refreshProfile } = useAuth()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg(null)
    const { data, error } = await supabase.rpc('claim_role', { claim_code: code.trim() })
    if (error) setMsg({ type: 'error', text: error.message })
    else if (!data) setMsg({ type: 'error', text: 'Wrong code.' })
    else {
      await refreshProfile()
      setMsg({ type: 'ok', text: `You are now a ${data}! 🎉` })
      setCode('')
    }
    setBusy(false)
  }

  return (
    <div className="auth-box clay">
      <h2>🔑 Role code</h2>
      <p className="hint">Current role: <span className={`role-badge role-${role}`}>{role}</span></p>
      <p className="hint">Got a moderator or admin pass from the site owner? Enter it here.</p>
      <form onSubmit={submit}>
        <input placeholder="Enter code" value={code} onChange={e => setCode(e.target.value)} required />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Checking…' : 'Claim role'}</button>
      </form>
      {msg && <p className={msg.type === 'error' ? 'error-msg' : 'ok-msg'}>{msg.text}</p>}
    </div>
  )
}
