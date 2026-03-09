import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type {
  Category,
  MenuItem,
  ModifierGroup,
  Modifier,
  MenuItemModifierGroup,
} from '../types/database'

interface MenuState {
  categories: Category[]
  menuItems: MenuItem[]
  modifierGroups: ModifierGroup[]
  modifiers: Modifier[]
  menuItemModifierGroups: MenuItemModifierGroup[]
  selectedCategory: string | null
  isLoading: boolean

  fetchMenu: (restaurantId: string) => Promise<void>
  setSelectedCategory: (categoryId: string | null) => void
  getItemsByCategory: (categoryId: string) => MenuItem[]
  getModifierGroupsForItem: (itemId: string) => (ModifierGroup & { modifiers: Modifier[] })[]

  createCategory: (restaurantId: string, name: string) => Promise<Category | null>
  updateCategory: (id: string, data: Partial<Category>) => Promise<boolean>
  deleteCategory: (id: string) => Promise<boolean>

  createMenuItem: (data: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>) => Promise<MenuItem | null>
  updateMenuItem: (id: string, data: Partial<MenuItem>) => Promise<boolean>
  deleteMenuItem: (id: string) => Promise<boolean>

  createModifierGroup: (
    restaurantId: string,
    name: string,
    menuItemIds: string[]
  ) => Promise<ModifierGroup | null>
  addModifier: (groupId: string, name: string, priceDelta: number) => Promise<Modifier | null>
  deleteModifierGroup: (id: string) => Promise<boolean>
  deleteModifier: (id: string) => Promise<boolean>
}

export const useMenuStore = create<MenuState>()((set, get) => ({
  categories: [],
  menuItems: [],
  modifierGroups: [],
  modifiers: [],
  menuItemModifierGroups: [],
  selectedCategory: null,
  isLoading: false,

  fetchMenu: async (restaurantId: string) => {
    set({ isLoading: true })
    const [catRes, itemRes, mgRes, modRes, mimgRes] = await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order'),
      supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order'),
      supabase
        .from('modifier_groups')
        .select('*')
        .eq('restaurant_id', restaurantId),
      supabase.from('modifiers').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('menu_item_modifier_groups').select('*'),
    ])

    set({
      categories: catRes.data || [],
      menuItems: itemRes.data || [],
      modifierGroups: mgRes.data || [],
      modifiers: modRes.data || [],
      menuItemModifierGroups: mimgRes.data || [],
      selectedCategory: catRes.data?.[0]?.id || null,
      isLoading: false,
    })
  },

  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),

  getItemsByCategory: (categoryId) => {
    return get().menuItems.filter((i) => i.category_id === categoryId)
  },

  getModifierGroupsForItem: (itemId) => {
    const { menuItemModifierGroups, modifierGroups, modifiers } = get()
    const groupIds = menuItemModifierGroups
      .filter((m) => m.menu_item_id === itemId)
      .map((m) => m.modifier_group_id)

    return modifierGroups
      .filter((g) => groupIds.includes(g.id))
      .map((g) => ({
        ...g,
        modifiers: modifiers.filter((m) => m.modifier_group_id === g.id),
      }))
  },

  createCategory: async (restaurantId, name) => {
    const maxSort = Math.max(0, ...get().categories.map((c) => c.sort_order))
    const { data, error } = await supabase
      .from('categories')
      .insert({ restaurant_id: restaurantId, name, sort_order: maxSort + 1, is_active: true })
      .select()
      .single()
    if (!error && data) {
      set({ categories: [...get().categories, data] })
      return data
    }
    return null
  },

  updateCategory: async (id, updates) => {
    const { error } = await supabase.from('categories').update(updates).eq('id', id)
    if (!error) {
      set({
        categories: get().categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })
      return true
    }
    return false
  },

  deleteCategory: async (id) => {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: false })
      .eq('id', id)
    if (!error) {
      set({ categories: get().categories.filter((c) => c.id !== id) })
      return true
    }
    return false
  },

  createMenuItem: async (data) => {
    const { data: item, error } = await supabase
      .from('menu_items')
      .insert(data)
      .select()
      .single()
    if (!error && item) {
      set({ menuItems: [...get().menuItems, item] })
      return item
    }
    return null
  },

  updateMenuItem: async (id, updates) => {
    const { error } = await supabase.from('menu_items').update(updates).eq('id', id)
    if (!error) {
      set({
        menuItems: get().menuItems.map((i) =>
          i.id === id ? { ...i, ...updates } : i
        ),
      })
      return true
    }
    return false
  },

  deleteMenuItem: async (id) => {
    const { error } = await supabase
      .from('menu_items')
      .update({ is_active: false })
      .eq('id', id)
    if (!error) {
      set({ menuItems: get().menuItems.filter((i) => i.id !== id) })
      return true
    }
    return false
  },

  createModifierGroup: async (restaurantId, name, menuItemIds) => {
    const { data: group, error } = await supabase
      .from('modifier_groups')
      .insert({
        restaurant_id: restaurantId,
        name,
        min_selections: 0,
        max_selections: 10,
        is_required: false,
      })
      .select()
      .single()

    if (!error && group) {
      if (menuItemIds.length > 0) {
        const links = menuItemIds.map((mid) => ({
          menu_item_id: mid,
          modifier_group_id: group.id,
        }))
        await supabase.from('menu_item_modifier_groups').insert(links)
        set({
          menuItemModifierGroups: [
            ...get().menuItemModifierGroups,
            ...links.map((l, i) => ({ ...l, id: `new_${i}_${Date.now()}` })),
          ],
        })
      }
      set({ modifierGroups: [...get().modifierGroups, group] })
      return group
    }
    return null
  },

  addModifier: async (groupId, name, priceDelta) => {
    const maxSort = Math.max(
      0,
      ...get()
        .modifiers.filter((m) => m.modifier_group_id === groupId)
        .map((m) => m.sort_order)
    )
    const { data, error } = await supabase
      .from('modifiers')
      .insert({
        modifier_group_id: groupId,
        name,
        price_delta: priceDelta,
        is_active: true,
        sort_order: maxSort + 1,
      })
      .select()
      .single()
    if (!error && data) {
      set({ modifiers: [...get().modifiers, data] })
      return data
    }
    return null
  },

  deleteModifierGroup: async (id) => {
    const { error } = await supabase.from('modifier_groups').delete().eq('id', id)
    if (!error) {
      set({
        modifierGroups: get().modifierGroups.filter((g) => g.id !== id),
        modifiers: get().modifiers.filter(
          (m) => m.modifier_group_id !== id
        ),
        menuItemModifierGroups: get().menuItemModifierGroups.filter(
          (l) => l.modifier_group_id !== id
        ),
      })
      return true
    }
    return false
  },

  deleteModifier: async (id) => {
    const { error } = await supabase.from('modifiers').delete().eq('id', id)
    if (!error) {
      set({ modifiers: get().modifiers.filter((m) => m.id !== id) })
      return true
    }
    return false
  },
}))
