'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';
import type { PaymentMethod } from '@/types';

export async function processPayment(
  orderId: string,
  amount: number,
  method: PaymentMethod
) {
  const session = await getStaffSession();
  if (!session) return { error: 'Oturum bulunamadı' };

  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from('orders')
    .select('total_amount, paid_amount, table_id')
    .eq('id', orderId)
    .single();

  if (!order) return { error: 'Sipariş bulunamadı' };

  const remaining = Number(order.total_amount) - Number(order.paid_amount);
  const paymentAmount = Math.min(amount, remaining);

  if (paymentAmount <= 0) {
    return { error: 'Ödenecek tutar yok' };
  }

  const { error: payError } = await supabase.from('payments').insert({
    order_id: orderId,
    restaurant_id: session.restaurant_id,
    amount: paymentAmount,
    payment_method: method,
    staff_id: session.staff_id,
  });

  if (payError) return { error: 'Ödeme kaydedilemedi: ' + payError.message };

  const newPaid = Number(order.paid_amount) + paymentAmount;
  const isFullyPaid = newPaid >= Number(order.total_amount);

  await supabase
    .from('orders')
    .update({
      paid_amount: newPaid,
      status: isFullyPaid ? 'closed' : undefined,
    })
    .eq('id', orderId);

  if (isFullyPaid && order.table_id) {
    await supabase
      .from('tables')
      .update({ status: 'available', current_order_id: null })
      .eq('id', order.table_id);
  }

  return {
    success: true,
    fully_paid: isFullyPaid,
    paid: newPaid,
    remaining: Number(order.total_amount) - newPaid,
  };
}

export async function getOrderPayments(orderId: string) {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('payments')
    .select('*, staff:staff(name)')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true });

  if (error) return [];
  return data || [];
}
