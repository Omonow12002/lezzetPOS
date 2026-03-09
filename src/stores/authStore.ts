import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { Staff, Restaurant, StaffRole } from '../types/database'

interface AuthState {
  staff: Staff | null
  restaurant: Restaurant | null
  isLoading: boolean
  error: string | null

  loginWithPin: (pin: string) => Promise<boolean>
  logout: () => void
  setRestaurant: (restaurant: Restaurant) => void
  hasRole: (...roles: StaffRole[]) => boolean
  clearError: () => void
}

function hashPin(pin: string): string {
  let hash = 0
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      staff: null,
      restaurant: null,
      isLoading: false,
      error: null,

      loginWithPin: async (pin: string) => {
        set({ isLoading: true, error: null })
        try {
          const pinHash = hashPin(pin)
          const { data: staffList, error } = await supabase
            .from('staff')
            .select('*')
            .eq('pin_hash', pinHash)
            .eq('is_active', true)
            .limit(1)

          if (error) throw error
          if (!staffList || staffList.length === 0) {
            set({ error: 'Geçersiz PIN kodu', isLoading: false })
            return false
          }

          const staff = staffList[0]

          if (staff.restaurant_id) {
            const { data: restaurant } = await supabase
              .from('restaurants')
              .select('*')
              .eq('id', staff.restaurant_id)
              .single()

            if (restaurant && !restaurant.is_active) {
              set({ error: 'Bu restoran aktif değil', isLoading: false })
              return false
            }

            set({ staff, restaurant, isLoading: false })
          } else {
            set({ staff, restaurant: null, isLoading: false })
          }
          return true
        } catch {
          set({ error: 'Giriş başarısız', isLoading: false })
          return false
        }
      },

      logout: () => {
        set({ staff: null, restaurant: null, error: null })
      },

      setRestaurant: (restaurant: Restaurant) => {
        set({ restaurant })
      },

      hasRole: (...roles: StaffRole[]) => {
        const staff = get().staff
        if (!staff) return false
        return roles.includes(staff.role as StaffRole)
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'lezzetpos-auth',
      partialize: (state) => ({
        staff: state.staff,
        restaurant: state.restaurant,
      }),
    }
  )
)
