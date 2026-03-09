'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';

export async function getCategories(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', rid)
    .eq('is_active', true)
    .order('sort_order');

  if (error) return [];
  return data || [];
}

export async function getMenuItems(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('menu_items')
    .select(`
      *,
      modifier_groups:menu_item_modifier_groups(
        modifier_group:modifier_groups(
          *,
          modifiers(*)
        )
      )
    `)
    .eq('restaurant_id', rid)
    .eq('is_active', true)
    .order('sort_order');

  if (error) return [];

  return (data || []).map((item: Record<string, unknown>) => ({
    ...item,
    modifier_groups: ((item.modifier_groups as Array<Record<string, unknown>>) || [])
      .map((mg) => mg.modifier_group)
      .filter(Boolean),
  }));
}

export async function createCategory(name: string, sortOrder: number = 0) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('categories')
    .insert({
      restaurant_id: session.restaurant_id,
      name,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  return { success: true, category: data };
}

export async function updateCategory(id: string, name: string, sortOrder: number) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('categories')
    .update({ name, sort_order: sortOrder })
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function deleteCategory(id: string) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('categories')
    .update({ is_active: false })
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function createMenuItem(data: {
  category_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  ingredients?: string;
  allergens?: string;
  spice_level?: string;
  portion_info?: string;
  kitchen_notes?: string;
  modifier_group_ids?: string[];
}) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { modifier_group_ids, ...itemData } = data;

  const { data: item, error } = await supabase
    .from('menu_items')
    .insert({
      restaurant_id: session.restaurant_id,
      ...itemData,
    })
    .select()
    .single();

  if (error || !item) return { error: error?.message || 'Ürün oluşturulamadı' };

  if (modifier_group_ids && modifier_group_ids.length > 0) {
    await supabase.from('menu_item_modifier_groups').insert(
      modifier_group_ids.map((mgId) => ({
        menu_item_id: item.id,
        modifier_group_id: mgId,
      }))
    );
  }

  return { success: true, item };
}

export async function updateMenuItem(
  id: string,
  data: {
    category_id?: string;
    name?: string;
    description?: string;
    price?: number;
    image_url?: string;
    ingredients?: string;
    allergens?: string;
    spice_level?: string;
    portion_info?: string;
    kitchen_notes?: string;
    is_active?: boolean;
    modifier_group_ids?: string[];
  }
) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();
  const { modifier_group_ids, ...itemData } = data;

  const { error } = await supabase
    .from('menu_items')
    .update(itemData)
    .eq('id', id)
    .eq('restaurant_id', session.restaurant_id);

  if (error) return { error: error.message };

  if (modifier_group_ids !== undefined) {
    await supabase
      .from('menu_item_modifier_groups')
      .delete()
      .eq('menu_item_id', id);

    if (modifier_group_ids.length > 0) {
      await supabase.from('menu_item_modifier_groups').insert(
        modifier_group_ids.map((mgId) => ({
          menu_item_id: id,
          modifier_group_id: mgId,
        }))
      );
    }
  }

  return { success: true };
}

export async function createModifierGroup(data: {
  name: string;
  is_required?: boolean;
  min_selections?: number;
  max_selections?: number;
  modifiers: { name: string; price_adjustment: number }[];
}) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const supabase = createServiceClient();

  const { data: group, error } = await supabase
    .from('modifier_groups')
    .insert({
      restaurant_id: session.restaurant_id,
      name: data.name,
      is_required: data.is_required || false,
      min_selections: data.min_selections || 0,
      max_selections: data.max_selections || 0,
    })
    .select()
    .single();

  if (error || !group) return { error: error?.message || 'Grup oluşturulamadı' };

  if (data.modifiers.length > 0) {
    await supabase.from('modifiers').insert(
      data.modifiers.map((m, idx) => ({
        modifier_group_id: group.id,
        name: m.name,
        price_adjustment: m.price_adjustment,
        sort_order: idx,
      }))
    );
  }

  return { success: true, group };
}

export async function getModifierGroups(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('modifier_groups')
    .select('*, modifiers(*)')
    .eq('restaurant_id', rid)
    .order('name');

  if (error) return [];
  return data || [];
}
