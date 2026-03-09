export type StaffRole = 'garson' | 'mutfak' | 'restoran_admin';
export type TableStatus = 'available' | 'occupied' | 'reserved';
export type OrderStatus = 'open' | 'sent_to_kitchen' | 'preparing' | 'ready' | 'served' | 'closed' | 'cancelled';
export type OrderItemStatus = 'pending' | 'sent_to_kitchen' | 'preparing' | 'ready' | 'served' | 'cancelled';
export type PaymentMethod = 'cash' | 'card';
export type OrderType = 'dine_in' | 'takeout';
export type SpiceLevel = 'none' | 'mild' | 'medium' | 'hot' | 'very_hot';

export interface Restaurant {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  logo_url: string | null;
  tax_rate: number;
  currency: string;
  is_active: boolean;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: string;
  restaurant_id: string;
  name: string;
  pin_hash: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StaffSession {
  staff_id: string;
  restaurant_id: string;
  name: string;
  role: StaffRole;
}

export interface SuperAdmin {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface SuperAdminSession {
  admin_id: string;
  email: string;
  name: string;
  type: 'super_admin';
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  ingredients: string | null;
  allergens: string | null;
  spice_level: SpiceLevel;
  portion_info: string | null;
  kitchen_notes: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  modifier_groups?: ModifierGroup[];
}

export interface ModifierGroup {
  id: string;
  restaurant_id: string;
  name: string;
  is_required: boolean;
  min_selections: number;
  max_selections: number;
  created_at: string;
  updated_at: string;
  modifiers?: Modifier[];
}

export interface Modifier {
  id: string;
  modifier_group_id: string;
  name: string;
  price_adjustment: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface MenuItemModifierGroup {
  id: string;
  menu_item_id: string;
  modifier_group_id: string;
}

export interface Table {
  id: string;
  restaurant_id: string;
  table_number: string;
  capacity: number;
  section: string | null;
  status: TableStatus;
  current_order_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  restaurant_id: string;
  table_id: string | null;
  staff_id: string | null;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  paid_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  table?: Table;
  staff?: Staff;
  payments?: Payment[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  menu_item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes: string | null;
  status: OrderItemStatus;
  sent_to_kitchen_at: string | null;
  created_at: string;
  updated_at: string;
  modifiers?: OrderItemModifier[];
}

export interface OrderItemModifier {
  id: string;
  order_item_id: string;
  modifier_id: string | null;
  modifier_name: string;
  price_adjustment: number;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  restaurant_id: string;
  amount: number;
  payment_method: PaymentMethod;
  staff_id: string | null;
  notes: string | null;
  created_at: string;
}

export interface DailyClosing {
  id: string;
  restaurant_id: string;
  closing_date: string;
  total_sales: number;
  cash_total: number;
  card_total: number;
  order_count: number;
  closed_by: string | null;
  notes: string | null;
  created_at: string;
}

export interface SelectedModifier {
  modifier_id: string;
  modifier_name: string;
  price_adjustment: number;
}

export interface CartItem {
  temp_id: string;
  menu_item_id: string;
  menu_item_name: string;
  quantity: number;
  unit_price: number;
  notes: string;
  modifiers: SelectedModifier[];
}
