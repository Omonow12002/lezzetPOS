'use client';

import { useState, useEffect, useCallback } from 'react';
import { getKitchenOrders, updateKitchenItemStatus, markAllItemsReady } from '@/app/actions/kitchen';
import { logout } from '@/app/actions/auth';
import { formatTime } from '@/lib/utils';

interface KitchenOrder {
  id: string;
  status: string;
  created_at: string;
  table: { table_number: string } | null;
  items: KitchenItem[];
}

interface KitchenItem {
  id: string;
  menu_item_name: string;
  quantity: number;
  notes: string | null;
  status: string;
  sent_to_kitchen_at: string | null;
  modifiers: { modifier_name: string }[];
}

export default function KitchenDisplay({ restaurantId }: { restaurantId: string }) {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setError(null);
      const data = await getKitchenOrders(restaurantId);
      setOrders(data as unknown as KitchenOrder[]);
    } catch (err) {
      console.error('[KitchenDisplay] Error loading orders:', err);
      setError('Siparişler yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.');
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleItemStatus = async (itemId: string, status: 'preparing' | 'ready') => {
    await updateKitchenItemStatus(itemId, status);
    await loadOrders();
  };

  const handleAllReady = async (orderId: string) => {
    await markAllItemsReady(orderId);
    await loadOrders();
  };

  const getTimeDiff = (sentAt: string | null) => {
    if (!sentAt) return '';
    const diff = Math.floor((Date.now() - new Date(sentAt).getTime()) / 60000);
    return `${diff} dk`;
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800 border-b border-gray-700">
        <h1 className="text-2xl font-bold">Mutfak Ekranı</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400">
            {orders.length} aktif sipariş
          </span>
          <form action={logout}>
            <button type="submit" className="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 text-sm">
              Çıkış
            </button>
          </form>
        </div>
      </div>

      {error && (
        <div className="p-6 bg-red-900 border-b-2 border-red-700">
          <div className="text-center">
            <p className="text-red-200 mb-4">{error}</p>
            <button
              onClick={loadOrders}
              className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white font-medium transition-colors"
            >
              Tekrar Yükle
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-[80vh]">
          <div className="w-12 h-12 border-4 border-gray-600 border-t-white rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-center">
            <p className="text-4xl mb-4">✓</p>
            <p className="text-xl text-gray-400">Bekleyen sipariş yok</p>
          </div>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {orders.map((order) => {
            const oldestSent = order.items
              .map((i) => i.sent_to_kitchen_at)
              .filter(Boolean)
              .sort()[0];
            const waitTime = oldestSent
              ? Math.floor((Date.now() - new Date(oldestSent).getTime()) / 60000)
              : 0;
            const isUrgent = waitTime > 15;

            return (
              <div
                key={order.id}
                className={`rounded-2xl border-2 overflow-hidden ${
                  isUrgent
                    ? 'border-red-500 bg-red-950'
                    : order.status === 'preparing'
                    ? 'border-yellow-500 bg-yellow-950'
                    : 'border-gray-600 bg-gray-800'
                }`}
              >
                <div className={`px-4 py-3 flex items-center justify-between ${
                  isUrgent ? 'bg-red-900' : 'bg-gray-700'
                }`}>
                  <div>
                    <span className="font-bold text-xl">
                      MASA {order.table?.table_number || '?'}
                    </span>
                    <span className="text-gray-400 text-sm ml-3">
                      {formatTime(order.created_at)}
                    </span>
                  </div>
                  {waitTime > 0 && (
                    <span className={`text-sm font-bold ${isUrgent ? 'text-red-400' : 'text-gray-400'}`}>
                      {waitTime} dk
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-start gap-3">
                      <button
                        onClick={() =>
                          handleItemStatus(
                            item.id,
                            item.status === 'sent_to_kitchen' ? 'preparing' : 'ready'
                          )
                        }
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg flex-shrink-0 ${
                          item.status === 'preparing'
                            ? 'bg-yellow-600 text-white'
                            : 'bg-gray-600 text-white hover:bg-green-600'
                        }`}
                      >
                        {item.status === 'preparing' ? '⏳' : '○'}
                      </button>
                      <div className="flex-1">
                        <p className="font-bold text-lg">
                          <span className="text-yellow-400 mr-2">{item.quantity}x</span>
                          {item.menu_item_name}
                        </p>
                        {item.modifiers.map((mod, idx) => (
                          <p key={idx} className="text-orange-400 text-sm">
                            • {mod.modifier_name}
                          </p>
                        ))}
                        {item.notes && (
                          <p className="text-yellow-300 text-sm mt-1">
                            NOT: {item.notes}
                          </p>
                        )}
                        {item.sent_to_kitchen_at && (
                          <p className="text-gray-500 text-xs mt-1">
                            {getTimeDiff(item.sent_to_kitchen_at)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 pt-0">
                  <button
                    onClick={() => handleAllReady(order.id)}
                    className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl font-bold text-lg active:scale-95 transition-transform"
                  >
                    HAZIR
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
