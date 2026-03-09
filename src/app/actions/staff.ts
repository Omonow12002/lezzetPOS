'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';
import type { StaffRole } from '@/types';

export async function getStaffList(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('staff')
    .select('id, restaurant_id, name, role, is_active, created_at')
    .eq('restaurant_id', rid)
    .order('name');

  if (error) return [];
  return data || [];
}

export async function createStaff(name: string, pin: string, role: StaffRole) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  if (pin.length < 4 || pin.length > 6) {
    return { error: 'PIN 4-6 haneli olmalıdır' };
  }

  const supabase = createServiceClient();

  const { data: pinHash } = await supabase.rpc('hash_pin', { p_pin: pin });

  const { data, error } = await supabase
    .from('staff')
    .insert({
      restaurant_id: session.restaurant_id,
      name,
      pin_hash: pinHash || pin,
      role,
    })
    .select('id, name, role, is_active, created_at')
    .single();

  if (error) return { error: error.message };
  return { success: true, staff: data };
}

export async function updateStaff(
  id: string,
  data: { name?: string; role?: StaffRole; is_active?: boolean; pin?: string }
) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const updateData: Record<string, unknown> = {};

  if (data.name) updateData.name = data.name;
  if (data.role) updateData.role = data.role;
  if (data.is_active !== undefined) updateData.is_active = data.is_active;

  if (data.pin) {
    const { data: pinHash } = await supabase.rpc('hash_pin', { p_pin: data.pin });
    updateData.pin_hash = pinHash || data.pin;
  }

  const { error } = await supabase
    .from('staff')
    .update(updateData)
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };
  return { success: true };
}
