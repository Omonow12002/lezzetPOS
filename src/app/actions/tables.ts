'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';

export async function getTables(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('tables')
    .select('*')
    .eq('restaurant_id', rid)
    .order('table_number');

  if (error) return [];
  return data || [];
}

export async function createTable(tableNumber: string, capacity: number = 4, section?: string) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('tables')
    .insert({
      restaurant_id: session.restaurant_id,
      table_number: tableNumber,
      capacity,
      section: section || null,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { error: 'Bu masa numarası zaten mevcut' };
    }
    return { error: error.message };
  }
  return { success: true, table: data };
}

export async function updateTable(id: string, data: {
  table_number?: string;
  capacity?: number;
  section?: string;
  status?: string;
}) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('tables')
    .update(data)
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteTable(id: string) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('tables')
    .delete()
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };
  return { success: true };
}
