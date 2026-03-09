'use client';

import { formatCurrency, formatTime, ORDER_ITEM_STATUS_LABELS } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import type { Order } from '@/types';

interface Props {
  orders: Order[];
  onCancelItem: (itemId: string, wasSent: boolean) => void;
  onPayment: () => void;
}

export default function OrderPanel({ orders, onCancelItem, onPayment }: Props) {
  if (orders.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-pos-xl text-pos-text-secondary">Henüz sipariş yok</p>
      </div>
    );
  }

  const activeOrder = orders[0];
  const remaining = Number(activeOrder.total_amount) - Number(activeOrder.paid_amount);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 bg-white border-b border-pos-border flex items-center justify-between">
        <div>
          <h3 className="text-pos-lg font-bold">Sipariş Detayı</h3>
          <p className="text-pos-xs text-pos-text-secondary">
            {formatTime(activeOrder.created_at)}
          </p>
        </div>
        <StatusBadge status={activeOrder.status} />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
        <div className="space-y-2">
          {(activeOrder.items || []).map((item) => (
            <div
              key={item.id}
              className={`pos-card p-3 ${
                item.status === 'cancelled' ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-pos-lg">{item.quantity}x</span>
                    <span className="font-semibold">{item.menu_item_name}</span>
                  </div>
                  {(item.modifiers || []).map((mod) => (
                    <p key={mod.id} className="text-pos-xs text-pos-text-secondary ml-8">
                      • {mod.modifier_name}
                      {mod.price_adjustment > 0 && ` (+${formatCurrency(mod.price_adjustment)})`}
                    </p>
                  ))}
                  {item.notes && (
                    <p className="text-pos-xs text-pos-warning ml-8">Not: {item.notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-pos-sm">
                    {formatCurrency(item.total_price)}
                  </span>
                  <StatusBadge status={item.status} labels={ORDER_ITEM_STATUS_LABELS} />
                  {item.status !== 'cancelled' && item.status !== 'served' && (
                    <button
                      onClick={() =>
                        onCancelItem(item.id, item.status !== 'pending')
                      }
                      className="text-pos-danger text-pos-sm font-medium ml-2"
                    >
                      İptal
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-white border-t border-pos-border space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-pos-base">Toplam</span>
          <span className="text-pos-xl font-bold">{formatCurrency(Number(activeOrder.total_amount))}</span>
        </div>
        {Number(activeOrder.paid_amount) > 0 && (
          <>
            <div className="flex items-center justify-between text-pos-success">
              <span className="text-pos-sm">Ödenen</span>
              <span className="font-semibold">{formatCurrency(Number(activeOrder.paid_amount))}</span>
            </div>
            <div className="flex items-center justify-between text-pos-danger">
              <span className="text-pos-sm">Kalan</span>
              <span className="font-bold">{formatCurrency(remaining)}</span>
            </div>
          </>
        )}
        <button
          onClick={onPayment}
          disabled={activeOrder.status === 'closed'}
          className="pos-btn-primary w-full text-pos-lg"
        >
          {activeOrder.status === 'closed' ? 'Ödeme Tamamlandı' : `Ödeme Al - ${formatCurrency(remaining)}`}
        </button>
      </div>
    </div>
  );
}
