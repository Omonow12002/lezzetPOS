import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import type { Staff, StaffRole } from '../../types/database'
import { Plus, Trash2, Shield, ChefHat, User } from 'lucide-react'

function hashPin(pin: string): string {
  let hash = 0
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

const roleLabels: Record<StaffRole, string> = {
  super_admin: 'Platform Yöneticisi',
  restaurant_admin: 'Restoran Yöneticisi',
  garson: 'Garson',
  mutfak: 'Mutfak',
}

const roleIcons: Record<StaffRole, typeof Shield> = {
  super_admin: Shield,
  restaurant_admin: Shield,
  garson: User,
  mutfak: ChefHat,
}

export default function StaffManagementPage() {
  const { restaurant, staff: currentStaff } = useAuthStore()
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [role, setRole] = useState<StaffRole>('garson')

  const fetchStaff = async () => {
    if (!restaurant?.id) return
    const { data } = await supabase
      .from('staff')
      .select('*')
      .eq('restaurant_id', restaurant.id)
      .eq('is_active', true)
      .order('created_at')
    if (data) setStaffList(data)
  }

  useEffect(() => {
    fetchStaff()
  }, [restaurant?.id])

  const handleAdd = async () => {
    if (!name.trim() || !pin || pin.length < 4 || !restaurant) return

    const { error } = await supabase.from('staff').insert({
      restaurant_id: restaurant.id,
      name: name.trim(),
      pin_hash: hashPin(pin),
      role,
      is_active: true,
    })

    if (!error) {
      setName('')
      setPin('')
      setRole('garson')
      setShowForm(false)
      fetchStaff()
    }
  }

  const handleDelete = async (id: string) => {
    if (id === currentStaff?.id) {
      alert('Kendinizi silemezsiniz')
      return
    }
    if (!confirm('Bu personel silinsin mi?')) return
    await supabase.from('staff').update({ is_active: false }).eq('id', id)
    fetchStaff()
  }

  const handleResetPin = async (id: string) => {
    const newPin = prompt('Yeni PIN girin (en az 4 haneli):')
    if (!newPin || newPin.length < 4) return
    await supabase
      .from('staff')
      .update({ pin_hash: hashPin(newPin) })
      .eq('id', id)
    alert('PIN güncellendi')
  }

  const availableRoles: StaffRole[] =
    currentStaff?.role === 'super_admin'
      ? ['restaurant_admin', 'garson', 'mutfak']
      : ['garson', 'mutfak']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Personel Yönetimi</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
        >
          <Plus className="w-4 h-4" />
          Personel Ekle
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-border p-6 mb-6 animate-fade-in">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500">Ad *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Personel adı"
                className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500">
                PIN Kodu * (en az 4 haneli)
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                maxLength={6}
                placeholder="****"
                className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-xs font-medium text-gray-500">Rol *</label>
            <div className="flex gap-3 mt-2">
              {availableRoles.map((r) => {
                const Icon = roleIcons[r]
                return (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      role === r
                        ? 'border-primary bg-blue-50 text-primary'
                        : 'border-border text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {roleLabels[r]}
                  </button>
                )
              })}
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

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-6 py-3 bg-gray-50 text-xs font-semibold text-gray-500 uppercase">
          <span>Ad</span>
          <span>Rol</span>
          <span>PIN</span>
          <span>İşlem</span>
        </div>
        {staffList.map((s) => {
          const Icon = roleIcons[s.role as StaffRole] || User
          return (
            <div
              key={s.id}
              className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-6 py-4 border-t border-border hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-gray-500" />
                </div>
                <span className="font-medium text-sm">{s.name}</span>
              </div>
              <span className="text-sm text-gray-500 px-3 py-1 bg-gray-100 rounded-full">
                {roleLabels[s.role as StaffRole]}
              </span>
              <button
                onClick={() => handleResetPin(s.id)}
                className="text-xs text-primary hover:underline"
              >
                PIN Sıfırla
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="p-1.5 rounded hover:bg-red-100"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </div>
          )
        })}
        {staffList.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            Henüz personel eklenmemiş
          </div>
        )}
      </div>
    </div>
  )
}
