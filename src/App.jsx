import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Navbar from './components/Navbar'
import Auth from './pages/Auth'
import Semesters from './pages/Semesters'
import SemesterSubjects from './pages/SemesterSubjects'
import SubjectPage from './pages/SubjectPage'
import Upload from './pages/Upload'
import MyNotes from './pages/MyNotes'
import Moderation from './pages/Moderation'
import Admin from './pages/Admin'
import RoleCode from './pages/RoleCode'
import Contact from './pages/Contact'

function Protected({ children, need }) {
  const { user, role, loading } = useAuth()
  if (loading) return <div className="center-msg">Loading…</div>
  if (!user) return <Navigate to="/auth" replace />
  if (need === 'mod' && !['admin', 'moderator'].includes(role)) return <Navigate to="/" replace />
  if (need === 'admin' && role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Semesters />} />
          <Route path="/sem/:sem" element={<SemesterSubjects />} />
          <Route path="/subject/:id" element={<SubjectPage />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/upload" element={<Protected><Upload /></Protected>} />
          <Route path="/my-notes" element={<Protected><MyNotes /></Protected>} />
          <Route path="/role-code" element={<Protected><RoleCode /></Protected>} />
          <Route path="/moderation" element={<Protected need="mod"><Moderation /></Protected>} />
          <Route path="/admin" element={<Protected need="admin"><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}
