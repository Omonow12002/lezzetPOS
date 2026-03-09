import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useTableStore } from '../../stores/tableStore'
import { Plus, Trash2 } from 'lucide-react'

export default function TableManagementPage() {
  const { restaurant } = useAuthStore()
  const { tables, fetchTables, createTable, deleteTable } = useTableStore()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [section, setSection] = useState('')
  const [capacity, setCapacity] = useState('4')

  useEffect(() => {
    if (restaurant?.id) fetchTables(restaurant.id)
  }, [restaurant?.id, fetchTables])

  const handleAdd = async () => {
    if (!name.trim() || !restaurant) return
    await createTable(restaurant.id, name.trim(), section.trim(), parseInt(capacity) || 4)
    setName('')
    setSection('')
    setCapacity('4')
    setShowForm(false)
  }

  const handleBulkAdd = async () => {
    if (!restaurant) return
    const count = parseInt(prompt('Kaç masa eklemek istiyorsunuz?') || '0')
    if (count <= 0 || count > 100) return
    const sectionName = prompt('Bölüm adı (opsiyonel):') || ''
    const existing = tables.length

    for (let i = 1; i <= count; i++) {
      await createTable(
        restaurant.id,
        `Masa ${existing + i}`,
        sectionName || undefined,
        4
      )
    }
  }

  const sections = new Map<string, typeof tables>()
  for (const t of tables) {
    const s = t.section || 'Genel'
    if (!sections.has(s)) sections.set(s, [])
    sections.get(s)!.push(t)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Masa Yönetimi</h1>
        <div className="flex gap-2">
          <button
            onClick={handleBulkAdd}
            className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Toplu Ekle
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
          >
            <Plus className="w-4 h-4" />
            Masa Ekle
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-border p-6 mb-6 animate-fade-in">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500">
                Masa Adı *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ör: Masa 1"
                className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">
                Bölüm
              </label>
              <input
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="ör: Teras"
                className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">
                Kapasite
              </label>
              <input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                min={1}
                className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4 justify-end">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium"
            >
              İptal
            </button>
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
            >
              Ekle
            </button>
          </div>
        </div>
      )}

      {Array.from(sections.entries()).map(([section, sectionTables]) => (
        <div key={section} className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {section} ({sectionTables.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {sectionTables.map((table) => (
              <div
                key={table.id}
                className="bg-white rounded-xl border border-border p-4 relative group"
              >
                <div className="text-lg font-bold text-gray-900">
                  {table.name}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {table.capacity} kişi
                </div>
                <button
                  onClick={() => {
                    if (confirm(`${table.name} silinsin mi?`))
                      deleteTable(table.id)
                  }}
                  className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {tables.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          Henüz masa eklenmemiş
        </div>
      )}
    </div>
  )
}
