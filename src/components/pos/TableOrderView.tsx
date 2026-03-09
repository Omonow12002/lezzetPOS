'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories, getMenuItems } from '@/app/actions/menu';
import { getTableOrders } from '@/app/actions/orders';
import { createOrder, addItemsToOrder, sendToKitchen, cancelOrderItem } from '@/app/actions/orders';
import { usePOSStore } from '@/lib/store/pos-store';
import MenuPanel from '@/components/pos/MenuPanel';
import CartPanel from '@/components/pos/CartPanel';
import OrderPanel from '@/components/pos/OrderPanel';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Order, Category, MenuItem } from '@/types';

interface Props {
  tableId: string;
  restaurantId: string;
  staffId: string;
}

export default function TableOrderView({ tableId, restaurantId }: Props) {
  const router = useRouter();
  const { cart, clearCart, setCategories, setMenuItems, categories, menuItems } = usePOSStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'order'>('menu');
  const [confirmCancel, setConfirmCancel] = useState<{ itemId: string; wasSent: boolean } | null>(null);
  const [tableName, setTableName] = useState('');

  const loadData = useCallback(async () => {
    const [cats, items, tableOrders] = await Promise.all([
      getCategories(restaurantId),
      getMenuItems(restaurantId),
      getTableOrders(tableId),
    ]);
    setCategories(cats as Category[]);
    setMenuItems(items as MenuItem[]);
    setOrders(tableOrders as Order[]);
    setLoading(false);
  }, [restaurantId, tableId, setCategories, setMenuItems]);

  useEffect(() => {
    loadData();
    const interval = setInterval(async () => {
      const tableOrders = await getTableOrders(tableId);
      setOrders(tableOrders as Order[]);
    }, 8000);
    return () => clearInterval(interval);
  }, [loadData, tableId]);

  useEffect(() => {
    async function fetchTable() {
      const { getTables } = await import('@/app/actions/tables');
      const tables = await getTables(restaurantId);
      const table = tables.find((t: { id: string }) => t.id === tableId);
      if (table) setTableName(table.table_number);
    }
    fetchTable();
  }, [tableId, restaurantId]);

  const activeOrder = orders.find((o) =>
    ['open', 'sent_to_kitchen', 'preparing', 'ready', 'served'].includes(o.status)
  );

  const handleSendOrder = useCallback(async () => {
    if (cart.length === 0) return;
    setSending(true);

    try {
      if (activeOrder) {
        const result = await addItemsToOrder(activeOrder.id, cart);
        if (result.success) {
          await sendToKitchen(activeOrder.id);
          clearCart();
          const tableOrders = await getTableOrders(tableId);
          setOrders(tableOrders as Order[]);
        }
      } else {
        const result = await createOrder(tableId, cart);
        if (result.success && result.order_id) {
          await sendToKitchen(result.order_id);
          clearCart();
          const tableOrders = await getTableOrders(tableId);
          setOrders(tableOrders as Order[]);
        }
      }
    } catch (error) {
      console.error('Order error:', error);
    } finally {
      setSending(false);
    }
  }, [cart, activeOrder, tableId, clearCart]);

  const handleCancelItem = useCallback(async (itemId: string) => {
    const result = await cancelOrderItem(itemId);
    if (result.success) {
      if (result.was_sent) {
        setConfirmCancel({ itemId, wasSent: true });
      }
      const tableOrders = await getTableOrders(tableId);
      setOrders(tableOrders as Order[]);
    }
    setConfirmCancel(null);
  }, [tableId]);

  const handlePayment = useCallback(() => {
    if (activeOrder) {
      router.push(`/pos/payment/${activeOrder.id}`);
    }
  }, [activeOrder, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-pos-border">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/pos')} className="pos-btn-ghost px-3 py-2 min-h-[40px]">
            ← Geri
          </button>
          <h2 className="text-pos-xl font-bold">Masa {tableName}</h2>
          {activeOrder && (
            <span className="pos-badge bg-blue-100 text-blue-800">
              Aktif Sipariş
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-4 py-2 rounded-lg text-pos-sm font-medium transition-all ${
                activeTab === 'menu'
                  ? 'bg-white shadow text-pos-primary'
                  : 'text-pos-text-secondary'
              }`}
            >
              Menü
            </button>
            <button
              onClick={() => setActiveTab('order')}
              className={`px-4 py-2 rounded-lg text-pos-sm font-medium transition-all ${
                activeTab === 'order'
                  ? 'bg-white shadow text-pos-primary'
                  : 'text-pos-text-secondary'
              }`}
            >
              Sipariş {activeOrder ? `(${activeOrder.items?.length || 0})` : ''}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'menu' ? (
          <>
            <div className="flex-1 overflow-hidden">
              <MenuPanel categories={categories} menuItems={menuItems} />
            </div>
            <div className="w-[380px] border-l border-pos-border bg-white overflow-hidden">
              <CartPanel
                onSendOrder={handleSendOrder}
                sending={sending}
                hasActiveOrder={!!activeOrder}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-hidden">
            <OrderPanel
              orders={orders}
              onCancelItem={(itemId, wasSent) => {
                if (wasSent) {
                  setConfirmCancel({ itemId, wasSent: true });
                } else {
                  handleCancelItem(itemId);
                }
              }}
              onPayment={handlePayment}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!confirmCancel}
        title="Ürün İptali"
        message="Bu ürün mutfağa gönderildi. Değiştirilsin mi?"
        confirmText="Evet, İptal Et"
        cancelText="Vazgeç"
        variant="danger"
        onConfirm={() => confirmCancel && handleCancelItem(confirmCancel.itemId)}
        onCancel={() => setConfirmCancel(null)}
      />
    </div>
  );
}
