import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useTheme } from '../ThemeContext'

export default function Navbar() {
  const { user, profile, role, isMod, isAdmin, signOut } = useAuth()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  return (
    <header className="navbar clay">
      <Link to="/" className="logo" onClick={close}>Digi<span>flo</span></Link>
      <button className="menu-btn btn btn-ghost" onClick={() => setOpen(o => !o)} aria-label="Menu">☰</button>
      <nav className={open ? 'open' : ''}>
        <NavLink to="/" end onClick={close}>Semesters</NavLink>
        {user && <NavLink to="/upload" onClick={close}>Upload</NavLink>}
        {user && <NavLink to="/my-notes" onClick={close}>My Uploads</NavLink>}
        {isMod && <NavLink to="/moderation" onClick={close}>Moderation</NavLink>}
        {isAdmin && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
        <NavLink to="/contact" onClick={close}>Contact</NavLink>
        {user && !isAdmin && <NavLink to="/role-code" onClick={close}>🔑 Role</NavLink>}
      </nav>
      <div className="nav-right">
        <button className="btn btn-ghost theme-btn" onClick={toggle} title="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        {user ? (
          <>
            <span className={`role-badge role-${role}`}>{role}</span>
            <span className="nav-name">{profile?.full_name || user.email}</span>
            <button className="btn btn-ghost" onClick={signOut}>Sign out</button>
          </>
        ) : (
          <Link to="/auth" className="btn btn-primary">Sign in</Link>
        )}
      </div>
    </header>
  )
}
