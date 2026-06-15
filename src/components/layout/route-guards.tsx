import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { AdminLayout } from '@/components/layout/admin-layout'
import { getRolePermissions } from '@/mock/auth'

export function ProtectedRoute() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  )
}

export function AdminOnlyRoute() {
  const { user } = useAuth()
  const perms = getRolePermissions(user?.role ?? 'ops')
  if (!perms.canAccessAccountManagement) return <Navigate to="/" replace />
  return <Outlet />
}

export function PublicRoute() {
  const { user } = useAuth()
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
