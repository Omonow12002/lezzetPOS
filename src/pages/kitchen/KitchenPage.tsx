import { useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useOrderStore } from '../../stores/orderStore'
import { supabase } from '../../lib/supabase'
import {
  ArrowLeft,
  Clock,
  ChefHat,
  CheckCircle2,
  Printer,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { tr } from 'date-fns/locale'

export default function KitchenPage() {
  const navigate = useNavigate()
  const { restaurant } = useAuthStore()
  const { orders, fetchActiveOrders, updateOrderItemStatus } = useOrderStore()

  useEffect(() => {
    if (!restaurant?.id) return
    fetchActiveOrders(restaurant.id)

    const channel = supabase
      .channel('kitchen-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'order_items',
        },
        () => {
          fetchActiveOrders(restaurant.id)
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        () => {
          fetchActiveOrders(restaurant.id)
        }
      )
      .subscribe()

    const interval = setInterval(() => fetchActiveOrders(restaurant.id), 15000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [restaurant?.id, fetchActiveOrders])

  const handleMarkPreparing = useCallback(
    async (itemId: string) => {
      await updateOrderItemStatus(itemId, 'preparing')
      if (restaurant?.id) fetchActiveOrders(restaurant.id)
    },
    [updateOrderItemStatus, fetchActiveOrders, restaurant?.id]
  )

  const handleMarkReady = useCallback(
    async (itemId: string) => {
      await updateOrderItemStatus(itemId, 'ready')
      if (restaurant?.id) fetchActiveOrders(restaurant.id)
    },
    [updateOrderItemStatus, fetchActiveOrders, restaurant?.id]
  )

  const handlePrintTicket = useCallback((order: typeof orders[0]) => {
    const items = order.order_items
      .filter((i) => ['sent', 'preparing'].includes(i.status))
      .map((i) => {
        let line = `${i.quantity}x ${i.menu_item?.name || 'Ürün'}`
        if (i.order_item_modifiers.length > 0) {
          line +=
            '\n' +
            i.order_item_modifiers.map((m) => `  • ${m.modifier_name}`).join('\n')
        }
        if (i.notes) line += `\n  Not: ${i.notes}`
        return line
      })
      .join('\n\n')

    const ticket = `
═══════════════════════
   ${order.table?.name || 'Masa'} - Sipariş #${order.order_number}
═══════════════════════

${items}

═══════════════════════
   ${new Date().toLocaleString('tr-TR')}
═══════════════════════`

    const w = window.open('', '_blank', 'width=300,height=600')
    if (w) {
      w.document.write(`<pre style="font-family:monospace;font-size:12px;">${ticket}</pre>`)
      w.document.close()
      w.print()
    }
  }, [])

  const activeOrders = orders.filter((o) =>
    o.order_items.some((i) => ['sent', 'preparing'].includes(i.status))
  )

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <header className="bg-gray-800 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/pos/tables')}
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <ChefHat className="w-6 h-6 text-orange-400" />
          <h1 className="text-lg font-bold text-white">Mutfak Ekranı</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-400">
            {activeOrders.length} aktif sipariş
          </div>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-4">
        {activeOrders.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <ChefHat className="w-16 h-16 mx-auto mb-4 text-gray-700" />
              <p className="text-xl font-medium">Bekleyen sipariş yok</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activeOrders.map((order) => (
              <div
                key={order.id}
                className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden animate-fade-in"
              >
                <div className="px-4 py-3 bg-gray-750 border-b border-gray-700 flex items-center justify-between">
                  <div>
                    <span className="text-white font-bold text-lg">
                      {order.table?.name || 'Masa'}
                    </span>
                    <span className="text-gray-400 text-sm ml-2">
                      #{order.order_number}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePrintTicket(order)}
                      className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-700 hover:text-white"
                      title="Yazdır"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(order.created_at), {
                        locale: tr,
                        addSuffix: false,
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-3 space-y-2">
                  {order.order_items
                    .filter((i) => ['sent', 'preparing'].includes(i.status))
                    .map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border transition-colors ${
                          item.status === 'preparing'
                            ? 'border-orange-500/50 bg-orange-500/10'
                            : 'border-gray-600 bg-gray-700/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-white font-medium">
                              <span className="text-orange-400 mr-1">
                                {item.quantity}x
                              </span>
                              {item.menu_item?.name || 'Ürün'}
                            </div>
                            {item.order_item_modifiers.map((mod) => (
                              <div
                                key={mod.id}
                                className="text-sm text-yellow-400"
                              >
                                • {mod.modifier_name}
                              </div>
                            ))}
                            {item.notes && (
                              <div className="text-sm text-gray-400 italic mt-1">
                                Not: {item.notes}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-1">
                            {item.status === 'sent' && (
                              <button
                                onClick={() => handleMarkPreparing(item.id)}
                                className="px-3 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-medium hover:bg-orange-600 active:scale-95"
                              >
                                Hazırla
                              </button>
                            )}
                            <button
                              onClick={() => handleMarkReady(item.id)}
                              className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-medium hover:bg-green-600 active:scale-95"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
