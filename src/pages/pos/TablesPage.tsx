import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useTableStore } from '../../stores/tableStore'
import { Users } from 'lucide-react'

const statusColors = {
  available: 'bg-green-50 border-green-200 hover:border-green-400',
  occupied: 'bg-orange-50 border-orange-200 hover:border-orange-400 pulse-border',
  reserved: 'bg-blue-50 border-blue-200 hover:border-blue-400',
}

const statusLabels = {
  available: 'Boş',
  occupied: 'Dolu',
  reserved: 'Rezerve',
}

const statusDots = {
  available: 'bg-green-500',
  occupied: 'bg-orange-500',
  reserved: 'bg-blue-500',
}

export default function TablesPage() {
  const navigate = useNavigate()
  const { restaurant } = useAuthStore()
  const { tables, fetchTables, isLoading, getTablesBySection } = useTableStore()

  useEffect(() => {
    if (restaurant?.id) {
      fetchTables(restaurant.id)
      const interval = setInterval(() => fetchTables(restaurant.id), 10000)
      return () => clearInterval(interval)
    }
  }, [restaurant?.id, fetchTables])

  const handleTableClick = (tableId: string) => {
    navigate(`/pos/order/${tableId}`)
  }

  const sections = getTablesBySection()

  if (isLoading && tables.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Masalar yükleniyor...</div>
      </div>
    )
  }

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <Users className="w-12 h-12 mb-4 text-gray-300" />
        <p className="text-lg font-medium">Henüz masa eklenmemiş</p>
        <p className="text-sm mt-1">Yönetim panelinden masa ekleyebilirsiniz</p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex items-center gap-6 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-sm text-gray-600">
            Boş ({tables.filter((t) => t.status === 'available').length})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500" />
          <span className="text-sm text-gray-600">
            Dolu ({tables.filter((t) => t.status === 'occupied').length})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-sm text-gray-600">
            Rezerve ({tables.filter((t) => t.status === 'reserved').length})
          </span>
        </div>
      </div>

      {Array.from(sections.entries()).map(([section, sectionTables]) => (
        <div key={section} className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {section}
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
            {sectionTables.map((table) => (
              <button
                key={table.id}
                onClick={() => handleTableClick(table.id)}
                className={`relative p-4 rounded-xl border-2 transition-all active:scale-95 ${statusColors[table.status]}`}
              >
                <div className="absolute top-2 right-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${statusDots[table.status]}`} />
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {table.name}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {statusLabels[table.status]}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {table.capacity} kişi
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
