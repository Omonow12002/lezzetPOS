'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';
import type { CartItem } from '@/types';

export async function createOrder(tableId: string, items: CartItem[]) {
  const session = await getStaffSession();
  if (!session) return { error: 'Oturum bulunamadı' };

  const supabase = createServiceClient();

  const totalAmount = items.reduce((sum, item) => {
    const modTotal = item.modifiers.reduce((ms, m) => ms + m.price_adjustment, 0);
    return sum + (item.unit_price + modTotal) * item.quantity;
  }, 0);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      restaurant_id: session.restaurant_id,
      table_id: tableId,
      staff_id: session.staff_id,
      order_type: 'dine_in',
      status: 'open',
      total_amount: totalAmount,
    })
    .select()
    .single();

  if (orderError || !order) {
    return { error: 'Sipariş oluşturulamadı: ' + orderError?.message };
  }

  for (const item of items) {
    const modTotal = item.modifiers.reduce((ms, m) => ms + m.price_adjustment, 0);
    const itemTotal = (item.unit_price + modTotal) * item.quantity;

    const { data: orderItem, error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: order.id,
        menu_item_id: item.menu_item_id,
        menu_item_name: item.menu_item_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: itemTotal,
        notes: item.notes || null,
        status: 'pending',
      })
      .select()
      .single();

    if (itemError || !orderItem) continue;

    if (item.modifiers.length > 0) {
      await supabase.from('order_item_modifiers').insert(
        item.modifiers.map((m) => ({
          order_item_id: orderItem.id,
          modifier_id: m.modifier_id,
          modifier_name: m.modifier_name,
          price_adjustment: m.price_adjustment,
        }))
      );
    }
  }

  await supabase
    .from('tables')
    .update({ status: 'occupied', current_order_id: order.id })
    .eq('id', tableId);

  return { success: true, order_id: order.id };
}

export async function addItemsToOrder(orderId: string, items: CartItem[]) {
  const session = await getStaffSession();
  if (!session) return { error: 'Oturum bulunamadı' };

  const supabase = createServiceClient();

  for (const item of items) {
    const modTotal = item.modifiers.reduce((ms, m) => ms + m.price_adjustment, 0);
    const itemTotal = (item.unit_price + modTotal) * item.quantity;

    const { data: orderItem, error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: orderId,
        menu_item_id: item.menu_item_id,
        menu_item_name: item.menu_item_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: itemTotal,
        notes: item.notes || null,
        status: 'pending',
      })
      .select()
      .single();

    if (itemError || !orderItem) continue;

    if (item.modifiers.length > 0) {
      await supabase.from('order_item_modifiers').insert(
        item.modifiers.map((m) => ({
          order_item_id: orderItem.id,
          modifier_id: m.modifier_id,
          modifier_name: m.modifier_name,
          price_adjustment: m.price_adjustment,
        }))
      );
    }
  }

  await supabase.rpc('recalculate_order_total', { p_order_id: orderId });

  return { success: true };
}

export async function sendToKitchen(orderId: string) {
  const session = await getStaffSession();
  if (!session) {
    console.error('[Orders] sendToKitchen: No session found');
    return { error: 'Oturum bulunamadı' };
  }

  const supabase = createServiceClient();
  const now = new Date().toISOString();

  try {
    console.log(`[Orders] Sending order ${orderId} to kitchen...`);

    // Update order items status
    const { error: itemsError, data: itemsData } = await supabase
      .from('order_items')
      .update({ status: 'sent_to_kitchen', sent_to_kitchen_at: now })
      .eq('order_id', orderId)
      .eq('status', 'pending');

    if (itemsError) {
      console.error(`[Orders] Error updating order items for ${orderId}:`, itemsError);
      return { error: 'Sipariş öğeleri güncellenemedi' };
    }

    console.log(`[Orders] Updated order items for ${orderId}`);

    // Update order status
    const { error: orderError, data: orderData } = await supabase
      .from('orders')
      .update({ status: 'sent_to_kitchen' })
      .eq('id', orderId);

    if (orderError) {
      console.error(`[Orders] Error updating order ${orderId}:`, orderError);
      return { error: 'Sipariş güncellenemedi' };
    }

    console.log(`[Orders] Successfully sent order ${orderId} to kitchen`);
    return { success: true };
  } catch (err) {
    console.error(`[Orders] Unexpected error in sendToKitchen:`, err);
    return { error: 'Beklenmeyen bir hata oluştu' };
  }
}

export async function updateOrderItemStatus(itemId: string, status: string) {
  const supabase = createServiceClient();

  const { error } = await supabase
    .from('order_items')
    .update({ status })
    .eq('id', itemId);

  if (error) return { error: error.message };
  return { success: true };
}

export async function cancelOrderItem(itemId: string) {
  const supabase = createServiceClient();

  const { data: item } = await supabase
    .from('order_items')
    .select('order_id, status')
    .eq('id', itemId)
    .single();

  if (!item) return { error: 'Ürün bulunamadı' };

  await supabase
    .from('order_items')
    .update({ status: 'cancelled' })
    .eq('id', itemId);

  await supabase.rpc('recalculate_order_total', { p_order_id: item.order_id });

  return { success: true, was_sent: item.status !== 'pending' };
}

export async function getOrderWithItems(orderId: string) {
  const supabase = createServiceClient();

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      table:tables(*),
      staff:staff(name),
      items:order_items(
        *,
        modifiers:order_item_modifiers(*)
      ),
      payments(*)
    `)
    .eq('id', orderId)
    .single();

  if (error || !order) return null;
  return order;
}

export async function getTableOrders(tableId: string) {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(
        *,
        modifiers:order_item_modifiers(*)
      ),
      payments(*)
    `)
    .eq('table_id', tableId)
    .in('status', ['open', 'sent_to_kitchen', 'preparing', 'ready', 'served'])
    .order('created_at', { ascending: false });

  if (error) return [];
  return data || [];
}
