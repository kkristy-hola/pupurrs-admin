import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MockStoreProvider } from '@/context/mock-store-context'
import { AuthProvider } from '@/context/auth-context'
import { ProtectedRoute, PublicRoute, AdminOnlyRoute } from '@/components/layout/route-guards'
import LoginPage from '@/pages/login'
import DashboardPage from '@/pages/dashboard'
import TicketListPage from '@/pages/ticket-list'
import TicketDetailPage from '@/pages/ticket-detail'
import DeviceListPage from '@/pages/device-list'
import DeviceDetailPage from '@/pages/device-detail'
import FaultCategoryPage from '@/pages/fault-categories'
import OperationLogPage from '@/pages/operation-logs'
import AccountManagementPage from '@/pages/account-management'

export default function App() {
  return (
    <MockStoreProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tickets" element={<TicketListPage />} />
              <Route path="/tickets/:id" element={<TicketDetailPage />} />
              <Route path="/devices" element={<DeviceListPage />} />
              <Route path="/devices/:id" element={<DeviceDetailPage />} />
              <Route path="/fault-categories" element={<FaultCategoryPage />} />
              <Route path="/operation-logs" element={<OperationLogPage />} />
              <Route element={<AdminOnlyRoute />}>
                <Route path="/accounts" element={<AccountManagementPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MockStoreProvider>
  )
}
