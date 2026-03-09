'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getStaffSession } from '@/lib/auth';

export async function getDailySummary(date?: string) {
  const session = await getStaffSession();
  if (!session) return null;

  const targetDate = date || new Date().toISOString().split('T')[0];
  const supabase = createServiceClient();

  const startOfDay = `${targetDate}T00:00:00`;
  const endOfDay = `${targetDate}T23:59:59`;

  const { data: orders } = await supabase
    .from('orders')
    .select('id, total_amount, status')
    .eq('restaurant_id', session.restaurant_id)
    .gte('created_at', startOfDay)
    .lte('created_at', endOfDay)
    .eq('status', 'closed');

  const { data: payments } = await supabase
    .from('payments')
    .select('amount, payment_method')
    .eq('restaurant_id', session.restaurant_id)
    .gte('created_at', startOfDay)
    .lte('created_at', endOfDay);

  const orderCount = orders?.length || 0;
  const totalSales = orders?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
  const cashTotal = payments
    ?.filter((p) => p.payment_method === 'cash')
    .reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const cardTotal = payments
    ?.filter((p) => p.payment_method === 'card')
    .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  return {
    date: targetDate,
    order_count: orderCount,
    total_sales: totalSales,
    cash_total: cashTotal,
    card_total: cardTotal,
  };
}

export async function closeDailyReport(date?: string) {
  const session = await getStaffSession();
  if (!session || session.role !== 'restoran_admin') {
    return { error: 'Yetkisiz erişim' };
  }

  const summary = await getDailySummary(date);
  if (!summary) return { error: 'Özet bilgiler alınamadı' };

  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from('daily_closings')
    .select('id')
    .eq('restaurant_id', session.restaurant_id)
    .eq('closing_date', summary.date)
    .single();

  if (existing) {
    return { error: 'Bu gün için kapanış zaten yapılmış' };
  }

  const { error } = await supabase.from('daily_closings').insert({
    restaurant_id: session.restaurant_id,
    closing_date: summary.date,
    total_sales: summary.total_sales,
    cash_total: summary.cash_total,
    card_total: summary.card_total,
    order_count: summary.order_count,
    closed_by: session.staff_id,
  });

  if (error) return { error: error.message };
  return { success: true, summary };
}

export async function getDailyClosings() {
  const session = await getStaffSession();
  if (!session) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('daily_closings')
    .select('*, closed_by_staff:staff(name)')
    .eq('restaurant_id', session.restaurant_id)
    .order('closing_date', { ascending: false })
    .limit(30);

  if (error) return [];
  return data || [];
}
