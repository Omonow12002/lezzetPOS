import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import LoginPage from './pages/LoginPage'
import POSLayout from './layouts/POSLayout'
import AdminLayout from './layouts/AdminLayout'
import TablesPage from './pages/pos/TablesPage'
import OrderPage from './pages/pos/OrderPage'
import KitchenPage from './pages/kitchen/KitchenPage'
import MenuManagementPage from './pages/admin/MenuManagementPage'
import TableManagementPage from './pages/admin/TableManagementPage'
import StaffManagementPage from './pages/admin/StaffManagementPage'
import DailyClosingPage from './pages/admin/DailyClosingPage'
import SuperAdminPage from './pages/admin/SuperAdminPage'
import ReportsPage from './pages/admin/ReportsPage'

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { staff } = useAuthStore()
  if (!staff) return <Navigate to="/login" replace />
  if (roles && !roles.includes(staff.role)) return <Navigate to="/pos/tables" replace />
  return <>{children}</>
}

export default function App() {
  const { staff } = useAuthStore()

  return (
    <Routes>
      <Route
        path="/login"
        element={staff ? <Navigate to="/pos/tables" replace /> : <LoginPage />}
      />

      <Route
        path="/pos"
        element={
          <ProtectedRoute>
            <POSLayout />
          </ProtectedRoute>
        }
      >
        <Route path="tables" element={<TablesPage />} />
        <Route path="order/:tableId" element={<OrderPage />} />
      </Route>

      <Route
        path="/kitchen"
        element={
          <ProtectedRoute roles={['mutfak', 'restaurant_admin', 'super_admin']}>
            <KitchenPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['restaurant_admin', 'super_admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="menu" element={<MenuManagementPage />} />
        <Route path="tables" element={<TableManagementPage />} />
        <Route path="staff" element={<StaffManagementPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="closing" element={<DailyClosingPage />} />
      </Route>

      <Route
        path="/super-admin"
        element={
          <ProtectedRoute roles={['super_admin']}>
            <SuperAdminPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={staff ? '/pos/tables' : '/login'} replace />} />
    </Routes>
  )
}
