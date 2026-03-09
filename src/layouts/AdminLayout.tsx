import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import {
  UtensilsCrossed,
  LayoutGrid,
  Menu,
  Users,
  BarChart3,
  Calendar,
  ArrowLeft,
  Shield,
} from 'lucide-react'

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { staff, restaurant } = useAuthStore()

  const navItems = [
    { path: '/admin/menu', icon: Menu, label: 'Menü' },
    { path: '/admin/tables', icon: LayoutGrid, label: 'Masalar' },
    { path: '/admin/staff', icon: Users, label: 'Personel' },
    { path: '/admin/reports', icon: BarChart3, label: 'Raporlar' },
    { path: '/admin/closing', icon: Calendar, label: 'Gün Sonu' },
    ...(staff?.role === 'super_admin'
      ? [{ path: '/super-admin', icon: Shield, label: 'Platform' }]
      : []),
  ]

  return (
    <div className="h-full flex bg-surface">
      <aside className="w-56 bg-white border-r border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-primary" />
            <span className="font-bold text-gray-900">
              {restaurant?.name || 'LezzetPOS'}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Yönetim Paneli</p>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === item.path
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-2 border-t border-border">
          <button
            onClick={() => navigate('/pos/tables')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            POS'a Dön
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}
