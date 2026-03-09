import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import {
  LayoutGrid,
  ChefHat,
  Settings,
  LogOut,
  UtensilsCrossed,
} from 'lucide-react'

export default function POSLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { staff, restaurant, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    { path: '/pos/tables', icon: LayoutGrid, label: 'Masalar' },
    { path: '/kitchen', icon: ChefHat, label: 'Mutfak' },
    ...(staff?.role === 'restaurant_admin' || staff?.role === 'super_admin'
      ? [{ path: '/admin/menu', icon: Settings, label: 'Yönetim' }]
      : []),
  ]

  return (
    <div className="h-full flex flex-col bg-surface">
      <header className="bg-white border-b border-border px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <UtensilsCrossed className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              {restaurant?.name || 'LezzetPOS'}
            </h1>
            <p className="text-xs text-gray-500">{staff?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname.startsWith(item.path)
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors ml-2"
          >
            <LogOut className="w-4 h-4" />
            Çıkış
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  )
}
