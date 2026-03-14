'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';

export async function getKitchenOrders(restaurantId?: string) {
  const session = await getStaffSession();
  const rid = restaurantId || session?.restaurant_id;
  if (!rid) {
    console.log('[Kitchen] No restaurant ID available');
    return [];
  }

  const supabase = createServiceClient();

  try {
    // Step 1: Fetch orders with basic info
    console.log('[Kitchen] Fetching orders for restaurant:', rid);
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('id, status, created_at, table_id')
      .eq('restaurant_id', rid)
      .in('status', ['sent_to_kitchen', 'preparing'])
      .order('created_at', { ascending: true });

    if (ordersError) {
      console.error('[Kitchen] Error fetching orders:', ordersError);
      return [];
    }

    if (!orders || orders.length === 0) {
      console.log('[Kitchen] No orders found with status sent_to_kitchen or preparing');
      return [];
    }

    console.log(`[Kitchen] Found ${orders.length} orders`);

    // Step 2: Fetch order items for these orders
    const orderIds = orders.map((o: any) => o.id);
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('id, order_id, menu_item_name, quantity, notes, status, sent_to_kitchen_at')
      .in('order_id', orderIds)
      .in('status', ['sent_to_kitchen', 'preparing']);

    if (itemsError) {
      console.error('[Kitchen] Error fetching order items:', itemsError);
      return [];
    }

    console.log(`[Kitchen] Found ${items?.length || 0} items across orders`);

    // Step 3: Fetch modifiers for items
    const itemIds = items?.map((i: any) => i.id) || [];
    let modifiersMap = new Map();

    if (itemIds.length > 0) {
      const { data: modifiers, error: modifiersError } = await supabase
        .from('order_item_modifiers')
        .select('order_item_id, modifier_name')
        .in('order_item_id', itemIds);

      if (modifiersError) {
        console.warn('[Kitchen] Error fetching modifiers (non-critical):', modifiersError);
      } else {
        console.log(`[Kitchen] Found ${modifiers?.length || 0} modifiers`);
        (modifiers || []).forEach((m: any) => {
          if (!modifiersMap.has(m.order_item_id)) {
            modifiersMap.set(m.order_item_id, []);
          }
          modifiersMap.get(m.order_item_id).push(m);
        });
      }
    }

    // Step 4: Fetch table info
    const tableIds = orders.map((o: any) => o.table_id).filter((id: any) => id);
    let tablesMap = new Map();

    if (tableIds.length > 0) {
      const { data: tables, error: tablesError } = await supabase
        .from('tables')
        .select('id, table_number')
        .in('id', tableIds);

      if (tablesError) {
        console.warn('[Kitchen] Error fetching tables (non-critical):', tablesError);
      } else {
        (tables || []).forEach((t: any) => {
          tablesMap.set(t.id, t.table_number);
        });
      }
    }

    // Step 5: Reconstruct the response data structure
    const result = orders
      .map((order: any) => ({
        id: order.id,
        status: order.status,
        created_at: order.created_at,
        table: order.table_id ? { table_number: tablesMap.get(order.table_id) || 'N/A' } : null,
        items: (items || [])
          .filter((item: any) => item.order_id === order.id)
          .map((item: any) => ({
            ...item,
            modifiers: modifiersMap.get(item.id) || [],
          })),
      }))
      .filter((order: any) => order.items.length > 0);

    console.log(`[Kitchen] Returning ${result.length} orders with items to kitchen display`);
    return result;
  } catch (err) {
    console.error('[Kitchen] Unexpected error in getKitchenOrders:', err);
    return [];
  }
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
