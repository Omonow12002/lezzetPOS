import type { OrderItem, MenuItem, OrderItemModifier } from '../types/database'

interface Props {
  items: (OrderItem & {
    menu_item?: MenuItem
    order_item_modifiers: OrderItemModifier[]
  })[]
}

const statusBadge: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Bekliyor' },
  sent: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Gönderildi' },
  preparing: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Hazırlanıyor' },
  ready: { bg: 'bg-green-100', text: 'text-green-700', label: 'Hazır' },
  served: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Servis Edildi' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-600', label: 'İptal' },
}

export default function OrderItemsList({ items }: Props) {
  return (
    <div>
      {items.map((item) => {
        const badge = statusBadge[item.status] || statusBadge.pending
        return (
          <div
            key={item.id}
            className={`px-4 py-3 border-b border-border ${
              item.status === 'cancelled' ? 'opacity-50' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-500">
                    {item.quantity}x
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {item.menu_item?.name || 'Ürün'}
                  </span>
                </div>
                {item.order_item_modifiers.map((mod) => (
                  <div key={mod.id} className="text-xs text-gray-500 ml-6">
                    • {mod.modifier_name}
                    {Number(mod.price_delta) > 0 &&
                      ` (+₺${Number(mod.price_delta).toFixed(2)})`}
                  </div>
                ))}
                {item.notes && (
                  <div className="text-xs text-gray-400 italic ml-6">
                    {item.notes}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  ₺{Number(item.total_price).toFixed(2)}
                </div>
                <span
                  className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${badge.bg} ${badge.text}`}
                >
                  {badge.label}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
