export interface Restaurant {
  id: string
  name: string
  slug: string
  address: string | null
  phone: string | null
  logo_url: string | null
  is_active: boolean
  settings: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type StaffRole = 'super_admin' | 'restaurant_admin' | 'garson' | 'mutfak'

export interface Staff {
  id: string
  restaurant_id: string | null
  name: string
  pin_hash: string
  role: StaffRole
  is_active: boolean
  created_at: string
}

export interface Category {
  id: string
  restaurant_id: string
  name: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface MenuItem {
  id: string
  restaurant_id: string
  category_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  ingredients: string | null
  allergens: string | null
  spice_level: number
  portion_info: string | null
  kitchen_note: string | null
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface ModifierGroup {
  id: string
  restaurant_id: string
  name: string
  min_selections: number
  max_selections: number
  is_required: boolean
  created_at: string
}

export interface Modifier {
  id: string
  modifier_group_id: string
  name: string
  price_delta: number
  is_active: boolean
  sort_order: number
  created_at: string
}

export interface MenuItemModifierGroup {
  id: string
  menu_item_id: string
  modifier_group_id: string
}

export interface RestaurantTable {
  id: string
  restaurant_id: string
  name: string
  section: string | null
  capacity: number
  status: 'available' | 'occupied' | 'reserved'
  sort_order: number
  is_active: boolean
  created_at: string
}

export type OrderStatus = 'open' | 'preparing' | 'ready' | 'served' | 'closed' | 'cancelled'
export type OrderType = 'dine_in' | 'takeaway' | 'delivery'

export interface Order {
  id: string
  restaurant_id: string
  table_id: string | null
  staff_id: string
  order_number: number
  status: OrderStatus
  order_type: OrderType
  subtotal: number
  tax: number
  discount: number
  total: number
  paid_amount: number
  notes: string | null
  created_at: string
  updated_at: string
}

export type OrderItemStatus = 'pending' | 'sent' | 'preparing' | 'ready' | 'served' | 'cancelled'

export interface OrderItem {
  id: string
  order_id: string
  menu_item_id: string
  quantity: number
  unit_price: number
  total_price: number
  notes: string | null
  status: OrderItemStatus
  created_at: string
}

export interface OrderItemModifier {
  id: string
  order_item_id: string
  modifier_id: string
  modifier_name: string
  price_delta: number
}

export type PaymentMethod = 'cash' | 'card' | 'split'

export interface Payment {
  id: string
  order_id: string
  restaurant_id: string
  staff_id: string
  amount: number
  method: PaymentMethod
  reference: string | null
  created_at: string
}

export interface DailyClosing {
  id: string
  restaurant_id: string
  staff_id: string
  closing_date: string
  total_sales: number
  cash_total: number
  card_total: number
  order_count: number
  notes: string | null
  created_at: string
}

export interface OrderWithItems extends Order {
  order_items: (OrderItem & {
    menu_item?: MenuItem
    order_item_modifiers: OrderItemModifier[]
  })[]
  table?: RestaurantTable
  staff?: Staff
  payments?: Payment[]
}
