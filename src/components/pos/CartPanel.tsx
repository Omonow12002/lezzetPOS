'use client';

import { usePOSStore } from '@/lib/store/pos-store';
import { formatCurrency } from '@/lib/utils';

interface Props {
  onSendOrder: () => void;
  sending: boolean;
  hasActiveOrder: boolean;
}

export default function CartPanel({ onSendOrder, sending, hasActiveOrder }: Props) {
  const { cart, removeFromCart, updateCartItemQuantity, getCartTotal, clearCart } = usePOSStore();

  const total = getCartTotal();

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-pos-border flex items-center justify-between">
        <h3 className="text-pos-lg font-bold">
          Sepet ({cart.length})
        </h3>
        {cart.length > 0 && (
          <button onClick={clearCart} className="text-pos-sm text-pos-danger font-medium">
            Temizle
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {cart.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-pos-text-secondary text-pos-sm">
              Menüden ürün ekleyin
            </p>
          </div>
        ) : (
          <div className="divide-y divide-pos-border">
            {cart.map((item) => {
              const modTotal = item.modifiers.reduce((s, m) => s + m.price_adjustment, 0);
              const lineTotal = (item.unit_price + modTotal) * item.quantity;

              return (
                <div key={item.temp_id} className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-semibold text-pos-sm">{item.menu_item_name}</p>
                      {item.modifiers.map((m) => (
                        <p key={m.modifier_id} className="text-pos-xs text-pos-text-secondary">
                          • {m.modifier_name}
                          {m.price_adjustment > 0 && ` (+${formatCurrency(m.price_adjustment)})`}
                        </p>
                      ))}
                      {item.notes && (
                        <p className="text-pos-xs text-pos-warning mt-1">Not: {item.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.temp_id)}
                      className="text-pos-danger text-pos-lg leading-none px-1"
                    >
                      &times;
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateCartItemQuantity(item.temp_id, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-pos-lg"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartItemQuantity(item.temp_id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-pos-lg"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-bold text-pos-sm">{formatCurrency(lineTotal)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-pos-border space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-pos-lg font-bold">Toplam</span>
          <span className="text-pos-xl font-bold text-pos-primary">{formatCurrency(total)}</span>
        </div>
        <button
          onClick={onSendOrder}
          disabled={cart.length === 0 || sending}
          className="pos-btn-success w-full text-pos-lg"
        >
          {sending
            ? 'Gönderiliyor...'
            : hasActiveOrder
            ? 'Mutfağa Ekle'
            : 'Mutfağa Gönder'}
        </button>
      </div>
    </div>
  );
}
