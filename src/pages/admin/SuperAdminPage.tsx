import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import type { Restaurant } from '../../types/database'
import {
  Plus,
  Building2,
  ToggleLeft,
  ToggleRight,
  Pencil,
  ArrowLeft,
  Shield,
  BarChart3,
  X,
} from 'lucide-react'

export default function SuperAdminPage() {
  const navigate = useNavigate()
  const { staff } = useAuthStore()
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [stats, setStats] = useState<
    Map<string, { orders: number; revenue: number }>
  >(new Map())

  const fetchRestaurants = async () => {
    const { data } = await supabase
      .from('restaurants')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setRestaurants(data)
  }

  const fetchStats = async () => {
    const { data: orders } = await supabase
      .from('orders')
      .select('restaurant_id, total')
      .neq('status', 'cancelled')

    if (orders) {
      const s = new Map<string, { orders: number; revenue: number }>()
      for (const o of orders) {
        const existing = s.get(o.restaurant_id) || { orders: 0, revenue: 0 }
        existing.orders++
        existing.revenue += Number(o.total)
        s.set(o.restaurant_id, existing)
      }
      setStats(s)
    }
  }

  useEffect(() => {
    fetchRestaurants()
    fetchStats()
  }, [])

  const handleSubmit = async () => {
    if (!name.trim() || !slug.trim()) return

    if (editingId) {
      await supabase
        .from('restaurants')
        .update({
          name: name.trim(),
          slug: slug.trim(),
          address: address.trim() || null,
          phone: phone.trim() || null,
        })
        .eq('id', editingId)
    } else {
      await supabase.from('restaurants').insert({
        name: name.trim(),
        slug: slug.trim(),
        address: address.trim() || null,
        phone: phone.trim() || null,
        is_active: true,
        settings: {},
      })
    }

    resetForm()
    fetchRestaurants()
  }

  const resetForm = () => {
    setName('')
    setSlug('')
    setAddress('')
    setPhone('')
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (r: Restaurant) => {
    setEditingId(r.id)
    setName(r.name)
    setSlug(r.slug)
    setAddress(r.address || '')
    setPhone(r.phone || '')
    setShowForm(true)
  }

  const handleToggle = async (id: string, currentState: boolean) => {
    await supabase
      .from('restaurants')
      .update({ is_active: !currentState })
      .eq('id', id)
    fetchRestaurants()
  }

  if (staff?.role !== 'super_admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Yetkiniz yok</p>
      </div>
    )
  }

  const totalOrders = Array.from(stats.values()).reduce(
    (s, v) => s + v.orders,
    0
  )
  const totalRevenue = Array.from(stats.values()).reduce(
    (s, v) => s + v.revenue,
    0
  )

  return (
    <div className="h-full flex flex-col bg-surface">
      <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/pos/tables')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Shield className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Platform Yönetimi
            </h1>
            <p className="text-xs text-gray-500">Super Admin</p>
          </div>
        </div>
        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
        >
          <Plus className="w-4 h-4" />
          Restoran Ekle
        </button>
      </header>

      <div className="flex-1 overflow-auto p-6">
        {/* Platform Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{restaurants.length}</div>
                <div className="text-sm text-gray-500">Toplam Restoran</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{totalOrders}</div>
                <div className="text-sm text-gray-500">Toplam Sipariş</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  ₺{totalRevenue.toFixed(0)}
                </div>
                <div className="text-sm text-gray-500">Toplam Gelir</div>
              </div>
            </div>
          </div>
        </div>

        {/* Restaurant Form */}
        {showForm && (
          <div className="bg-white rounded-xl border border-border p-6 mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingId ? 'Restoran Düzenle' : 'Yeni Restoran'}
              </h2>
              <button
                onClick={resetForm}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500">
                  Restoran Adı *
                </label>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (!editingId) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '')
                      )
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">
                  Slug *
                </label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">
                  Adres
                </label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">
                  Telefon
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4 justify-end">
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium"
              >
                İptal
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
              >
                {editingId ? 'Güncelle' : 'Oluştur'}
              </button>
            </div>
          </div>
        )}

        {/* Restaurant List */}
        <div className="space-y-3">
          {restaurants.map((r) => {
            const rStats = stats.get(r.id) || { orders: 0, revenue: 0 }
            return (
              <div
                key={r.id}
                className={`bg-white rounded-xl border p-6 transition-colors ${
                  r.is_active
                    ? 'border-border'
                    : 'border-red-200 bg-red-50/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-gray-500" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{r.name}</div>
                      <div className="text-sm text-gray-500">
                        {r.address || 'Adres belirtilmemiş'}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        /{r.slug}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {rStats.orders} sipariş
                      </div>
                      <div className="text-xs text-gray-500">
                        ₺{rStats.revenue.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(r)}
                        className="p-2 rounded-lg hover:bg-gray-100"
                      >
                        <Pencil className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={() => handleToggle(r.id, r.is_active)}
                        className="p-2 rounded-lg hover:bg-gray-100"
                        title={r.is_active ? 'Deaktive Et' : 'Aktive Et'}
                      >
                        {r.is_active ? (
                          <ToggleRight className="w-6 h-6 text-green-500" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
