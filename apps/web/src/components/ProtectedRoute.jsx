/**
 * ProtectedRoute — checks auth & role before rendering.
 */
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLE_LANDING = { citizen: '/', staff: '/staff', field_worker: '/work', admin: '/admin' }

export default function ProtectedRoute({ children, roles }) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <span className="material-symbols-outlined text-4xl text-secondary animate-spin">progress_activity</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user?.role)) {
    // Redirect to user's own landing page
    return <Navigate to={ROLE_LANDING[user?.role] || '/'} replace />
  }

  return children
}
