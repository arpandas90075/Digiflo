import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [mode, setMode] = useState('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg(null)
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.origin,
        },
      })
      if (error) setMsg({ type: 'error', text: error.message })
      else if (data.session) navigate('/')
      else setMsg({ type: 'ok', text: 'Account created! Check your email to confirm, then sign in.' })
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg({ type: 'error', text: error.message })
      else navigate('/')
    }
    setBusy(false)
  }

  return (
    <div className="auth-box clay">
      <h2>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
      <form onSubmit={submit}>
        {mode === 'signup' && (
          <input placeholder="Full name" value={fullName} onChange={e => setFullName(e.target.value)} required />
        )}
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required />
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
        </button>
      </form>
      {msg && <p className={msg.type === 'error' ? 'error-msg' : 'ok-msg'}>{msg.text}</p>}
      <p className="switch-mode">
        {mode === 'signin' ? "No account? " : 'Already registered? '}
        <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMsg(null) }}>
          {mode === 'signin' ? 'Sign up' : 'Sign in'}
        </button>
      </p>
    </div>
  )
}
