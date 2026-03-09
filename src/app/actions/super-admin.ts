'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getSuperAdminSession } from '@/lib/auth';

export async function getAllRestaurants() {
  const session = await getSuperAdminSession();
  if (!session) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .order('name');

  if (error) return [];
  return data || [];
}

export async function createRestaurant(data: {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
}) {
  const session = await getSuperAdminSession();
  if (!session) return { error: 'Yetkisiz erişim' };

  const supabase = createServiceClient();
  const { data: restaurant, error } = await supabase
    .from('restaurants')
    .insert(data)
    .select()
    .single();

  if (error) return { error: error.message };
  return { success: true, restaurant };
}

export async function updateRestaurant(
  id: string,
  data: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    is_active?: boolean;
    tax_rate?: number;
  }
) {
  const session = await getSuperAdminSession();
  if (!session) return { error: 'Yetkisiz erişim' };

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('restaurants')
    .update(data)
    .eq('id', id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function getPlatformStats() {
  const session = await getSuperAdminSession();
  if (!session) return null;

  const supabase = createServiceClient();

  const { count: restaurantCount } = await supabase
    .from('restaurants')
    .select('*', { count: 'exact', head: true });

  const { count: activeCount } = await supabase
    .from('restaurants')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const today = new Date().toISOString().split('T')[0];
  const { data: todayPayments } = await supabase
    .from('payments')
    .select('amount')
    .gte('created_at', `${today}T00:00:00`);

  const todayRevenue = todayPayments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const { count: todayOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${today}T00:00:00`);

  return {
    total_restaurants: restaurantCount || 0,
    active_restaurants: activeCount || 0,
    today_revenue: todayRevenue,
    today_orders: todayOrders || 0,
  };
}

export async function createInitialStaffForRestaurant(
  restaurantId: string,
  adminName: string,
  adminPin: string
) {
  const session = await getSuperAdminSession();
  if (!session) return { error: 'Yetkisiz erişim' };

  const supabase = createServiceClient();

  const { data: pinHash } = await supabase.rpc('hash_pin', { p_pin: adminPin });

  const { error } = await supabase.from('staff').insert({
    restaurant_id: restaurantId,
    name: adminName,
    pin_hash: pinHash || adminPin,
    role: 'restoran_admin',
  });

  if (error) return { error: error.message };
  return { success: true };
}
