import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAdmin?: boolean
}

function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin } = useAuthStore()

  // ─── No autenticado → redirige al login ───
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // ─── Requiere admin pero no lo es → redirige al inicio ───
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
