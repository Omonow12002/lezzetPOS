'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';

export async function getKitchenOrders(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      status,
      created_at,
      table:tables(table_number),
      items:order_items(
        id,
        menu_item_name,
        quantity,
        notes,
        status,
        sent_to_kitchen_at,
        modifiers:order_item_modifiers(modifier_name)
      )
    `)
    .eq('restaurant_id', rid)
    .in('status', ['sent_to_kitchen', 'preparing'])
    .order('created_at', { ascending: true });

  if (error) return [];

  return (data || []).map((order: Record<string, unknown>) => ({
    ...order,
    items: ((order.items as Array<Record<string, unknown>>) || []).filter(
      (item) => item.status === 'sent_to_kitchen' || item.status === 'preparing'
    ),
  })).filter((order: { items: unknown[] }) => order.items.length > 0);
}

export async function updateKitchenItemStatus(
  itemId: string,
  status: 'preparing' | 'ready'
) {
  const supabase = createServiceClient();

  const { error } = await supabase
    .from('order_items')
    .update({ status })
    .eq('id', itemId);

  if (error) return { error: error.message };

  const { data: item } = await supabase
    .from('order_items')
    .select('order_id')
    .eq('id', itemId)
    .single();

  if (item) {
    const { data: allItems } = await supabase
      .from('order_items')
      .select('status')
      .eq('order_id', item.order_id)
      .neq('status', 'cancelled');

    if (allItems) {
      const allReady = allItems.every((i: { status: string }) => i.status === 'ready' || i.status === 'served');
      const anyPreparing = allItems.some((i: { status: string }) => i.status === 'preparing');

      let orderStatus = 'sent_to_kitchen';
      if (allReady) orderStatus = 'ready';
      else if (anyPreparing || status === 'preparing') orderStatus = 'preparing';

      await supabase
        .from('orders')
        .update({ status: orderStatus })
        .eq('id', item.order_id);
    }
  }

  return { success: true };
}

export async function markAllItemsReady(orderId: string) {
  const supabase = createServiceClient();

  await supabase
    .from('order_items')
    .update({ status: 'ready' })
    .eq('order_id', orderId)
    .in('status', ['sent_to_kitchen', 'preparing']);

  await supabase
    .from('orders')
    .update({ status: 'ready' })
    .eq('id', orderId);

  return { success: true };
}
