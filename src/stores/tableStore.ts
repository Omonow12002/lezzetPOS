import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { RestaurantTable } from '../types/database'

interface TableState {
  tables: RestaurantTable[]
  isLoading: boolean

  fetchTables: (restaurantId: string) => Promise<void>
  updateTableStatus: (
    tableId: string,
    status: RestaurantTable['status']
  ) => Promise<boolean>
  createTable: (
    restaurantId: string,
    name: string,
    section?: string,
    capacity?: number
  ) => Promise<RestaurantTable | null>
  deleteTable: (id: string) => Promise<boolean>
  getTablesBySection: () => Map<string, RestaurantTable[]>
}

export const useTableStore = create<TableState>()((set, get) => ({
  tables: [],
  isLoading: false,

  fetchTables: async (restaurantId: string) => {
    set({ isLoading: true })
    const { data, error } = await supabase
      .from('tables')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true)
      .order('sort_order')

    if (!error && data) {
      set({ tables: data, isLoading: false })
    } else {
      set({ isLoading: false })
    }
  },

  updateTableStatus: async (tableId, status) => {
    const { error } = await supabase
      .from('tables')
      .update({ status })
      .eq('id', tableId)

    if (!error) {
      set({
        tables: get().tables.map((t) =>
          t.id === tableId ? { ...t, status } : t
        ),
      })
      return true
    }
    return false
  },

  createTable: async (restaurantId, name, section, capacity = 4) => {
    const maxSort = Math.max(0, ...get().tables.map((t) => t.sort_order))
    const { data, error } = await supabase
      .from('tables')
      .insert({
        restaurant_id: restaurantId,
        name,
        section: section || null,
        capacity,
        status: 'available',
        sort_order: maxSort + 1,
        is_active: true,
      })
      .select()
      .single()

    if (!error && data) {
      set({ tables: [...get().tables, data] })
      return data
    }
    return null
  },

  deleteTable: async (id) => {
    const { error } = await supabase
      .from('tables')
      .update({ is_active: false })
      .eq('id', id)
    if (!error) {
      set({ tables: get().tables.filter((t) => t.id !== id) })
      return true
    }
    return false
  },

  getTablesBySection: () => {
    const tables = get().tables
    const sections = new Map<string, RestaurantTable[]>()
    for (const table of tables) {
      const section = table.section || 'Genel'
      if (!sections.has(section)) sections.set(section, [])
      sections.get(section)!.push(table)
    }
    return sections
  },
}))
