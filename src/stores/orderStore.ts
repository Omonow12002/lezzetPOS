import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type {
  Order,
  OrderItem,
  MenuItem,
  Modifier,
  OrderWithItems,
} from '../types/database'

interface CartItem {
  menuItem: MenuItem
  quantity: number
  notes: string
  modifiers: Modifier[]
  tempId: string
}

interface OrderState {
  orders: OrderWithItems[]
  currentOrder: OrderWithItems | null
  cart: CartItem[]
  isLoading: boolean
  error: string | null

  fetchOrders: (restaurantId: string) => Promise<void>
  fetchOrderByTable: (tableId: string) => Promise<OrderWithItems | null>
  createOrder: (
    restaurantId: string,
    tableId: string,
    staffId: string
  ) => Promise<Order | null>
  addToCart: (menuItem: MenuItem, modifiers?: Modifier[], notes?: string) => void
  removeFromCart: (tempId: string) => void
  updateCartItemQuantity: (tempId: string, quantity: number) => void
  clearCart: () => void
  sendToKitchen: (orderId: string) => Promise<boolean>
  submitCart: (orderId: string) => Promise<boolean>
  updateOrderItemStatus: (
    itemId: string,
    status: OrderItem['status']
  ) => Promise<boolean>
  updateOrderStatus: (
    orderId: string,
    status: Order['status']
  ) => Promise<boolean>
  setCurrentOrder: (order: OrderWithItems | null) => void
  recalculateOrderTotal: (orderId: string) => Promise<void>
  fetchActiveOrders: (restaurantId: string) => Promise<void>
}

let counter = 0
function tempId(): string {
  return `tmp_${Date.now()}_${++counter}`
}

export const useOrderStore = create<OrderState>()((set, get) => ({
  orders: [],
  currentOrder: null,
  cart: [],
  isLoading: false,
  error: null,

  fetchOrders: async (restaurantId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        table:tables(*),
        staff:staff(*),
        order_items(
          *,
          menu_item:menu_items(*),
          order_item_modifiers(*)
        ),
        payments(*)
      `)
      .eq('restaurant_id', restaurantId)
      .in('status', ['open', 'preparing', 'ready', 'served'])
      .order('created_at', { ascending: false })

    if (!error && data) {
      set({ orders: data as unknown as OrderWithItems[] })
    }
  },

  fetchActiveOrders: async (restaurantId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        table:tables(*),
        staff:staff(*),
        order_items(
          *,
          menu_item:menu_items(*),
          order_item_modifiers(*)
        ),
        payments(*)
      `)
      .eq('restaurant_id', restaurantId)
      .in('status', ['open', 'preparing', 'ready'])
      .order('created_at', { ascending: false })

    if (!error && data) {
      set({ orders: data as unknown as OrderWithItems[] })
    }
  },

  fetchOrderByTable: async (tableId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        table:tables(*),
        staff:staff(*),
        order_items(
          *,
          menu_item:menu_items(*),
          order_item_modifiers(*)
        ),
        payments(*)
      `)
      .eq('table_id', tableId)
      .in('status', ['open', 'preparing', 'ready', 'served'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!error && data) {
      const order = data as unknown as OrderWithItems
      set({ currentOrder: order })
      return order
    }
    set({ currentOrder: null })
    return null
  },

  createOrder: async (restaurantId, tableId, staffId) => {
    const { data, error } = await supabase
      .from('orders')
      .insert({
        restaurant_id: restaurantId,
        table_id: tableId,
        staff_id: staffId,
        status: 'open',
        order_type: 'dine_in',
        subtotal: 0,
        tax: 0,
        discount: 0,
        total: 0,
        paid_amount: 0,
      })
      .select()
      .single()

    if (!error && data) {
      await supabase
        .from('tables')
        .update({ status: 'occupied' })
        .eq('id', tableId)

      const order: OrderWithItems = {
        ...data,
        order_items: [],
        payments: [],
      }
      set({ currentOrder: order })
      return data
    }
    return null
  },

  addToCart: (menuItem, modifiers = [], notes = '') => {
    const cart = get().cart
    const item: CartItem = {
      menuItem,
      quantity: 1,
      notes,
      modifiers,
      tempId: tempId(),
    }
    set({ cart: [...cart, item] })
  },

  removeFromCart: (id: string) => {
    set({ cart: get().cart.filter((i) => i.tempId !== id) })
  },

  updateCartItemQuantity: (id: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeFromCart(id)
      return
    }
    set({
      cart: get().cart.map((i) =>
        i.tempId === id ? { ...i, quantity } : i
      ),
    })
  },

  clearCart: () => set({ cart: [] }),

  submitCart: async (orderId: string) => {
    const cart = get().cart
    if (cart.length === 0) return false

    try {
      for (const item of cart) {
        const modifierTotal = item.modifiers.reduce(
          (sum, m) => sum + Number(m.price_delta),
          0
        )
        const unitPrice = Number(item.menuItem.price) + modifierTotal
        const totalPrice = unitPrice * item.quantity

        const { data: orderItem, error: itemError } = await supabase
          .from('order_items')
          .insert({
            order_id: orderId,
            menu_item_id: item.menuItem.id,
            quantity: item.quantity,
            unit_price: unitPrice,
            total_price: totalPrice,
            notes: item.notes || null,
            status: 'pending',
          })
          .select()
          .single()

        if (itemError || !orderItem) continue

        if (item.modifiers.length > 0) {
          const modifierRows = item.modifiers.map((m) => ({
            order_item_id: orderItem.id,
            modifier_id: m.id,
            modifier_name: m.name,
            price_delta: Number(m.price_delta),
          }))
          await supabase.from('order_item_modifiers').insert(modifierRows)
        }
      }

      await get().recalculateOrderTotal(orderId)
      set({ cart: [] })
      await get().fetchOrderByTable(
        get().currentOrder?.table_id || ''
      )
      return true
    } catch {
      return false
    }
  },

  sendToKitchen: async (orderId: string) => {
    const { error } = await supabase
      .from('order_items')
      .update({ status: 'sent' })
      .eq('order_id', orderId)
      .eq('status', 'pending')

    if (!error) {
      await supabase
        .from('orders')
        .update({ status: 'preparing' })
        .eq('id', orderId)

      await get().fetchOrderByTable(get().currentOrder?.table_id || '')
      return true
    }
    return false
  },

  updateOrderItemStatus: async (itemId, status) => {
    const { error } = await supabase
      .from('order_items')
      .update({ status })
      .eq('id', itemId)

    if (!error) {
      const current = get().currentOrder
      if (current) {
        set({
          currentOrder: {
            ...current,
            order_items: current.order_items.map((i) =>
              i.id === itemId ? { ...i, status } : i
            ),
          },
        })
      }
      return true
    }
    return false
  },

  updateOrderStatus: async (orderId, status) => {
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (!error) {
      if (status === 'closed') {
        const current = get().currentOrder
        if (current?.table_id) {
          await supabase
            .from('tables')
            .update({ status: 'available' })
            .eq('id', current.table_id)
        }
      }
      return true
    }
    return false
  },

  setCurrentOrder: (order) => set({ currentOrder: order }),

  recalculateOrderTotal: async (orderId: string) => {
    const { data: items } = await supabase
      .from('order_items')
      .select('total_price')
      .eq('order_id', orderId)
      .neq('status', 'cancelled')

    if (items) {
      const subtotal = items.reduce(
        (sum, i) => sum + Number(i.total_price),
        0
      )
      await supabase
        .from('orders')
        .update({ subtotal, total: subtotal })
        .eq('id', orderId)
    }
  },
}))
