'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getOrderWithItems } from '@/app/actions/orders';
import { processPayment, getOrderPayments } from '@/app/actions/payments';
import { formatCurrency, formatTime } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Order, Payment, PaymentMethod } from '@/types';

export default function PaymentView({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');

  const loadData = useCallback(async () => {
    const [orderData, paymentData] = await Promise.all([
      getOrderWithItems(orderId),
      getOrderPayments(orderId),
    ]);
    setOrder(orderData as Order | null);
    setPayments(paymentData as Payment[]);
    setLoading(false);

    if (orderData) {
      const remaining = Number(orderData.total_amount) - Number(orderData.paid_amount);
      setAmount(remaining.toFixed(2));
    }
  }, [orderId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePayment = async () => {
    const payAmount = parseFloat(amount);
    if (isNaN(payAmount) || payAmount <= 0) return;

    setProcessing(true);
    const result = await processPayment(orderId, payAmount, method);

    if (result.success) {
      if (result.fully_paid) {
        router.push('/pos');
      } else {
        await loadData();
      }
    }
    setProcessing(false);
  };

  const handleQuickAmount = (quickAmount: number) => {
    setAmount(quickAmount.toFixed(2));
  };

  if (loading || !order) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const total = Number(order.total_amount);
  const paid = Number(order.paid_amount);
  const remaining = total - paid;

  const quickAmounts = [50, 100, 200, 500].filter((a) => a <= remaining);

  return (
    <div className="h-[calc(100vh-56px)] flex">
      <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
        <button onClick={() => router.back()} className="pos-btn-ghost px-3 py-2 min-h-[40px] mb-4">
          ← Geri
        </button>

        <div className="pos-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-pos-2xl font-bold">Ödeme</h2>
            {order.table && (
              <span className="text-pos-lg font-semibold text-pos-text-secondary">
                Masa {(order.table as { table_number: string }).table_number}
              </span>
            )}
          </div>

          <div className="space-y-2 mb-6">
            {(order.items || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between py-1">
                <div>
                  <span className="font-medium">{item.quantity}x {item.menu_item_name}</span>
                  {(item.modifiers || []).map((mod) => (
                    <span key={mod.id} className="text-pos-xs text-pos-text-secondary block ml-6">
                      • {mod.modifier_name}
                    </span>
                  ))}
                </div>
                <span className="font-semibold">{formatCurrency(item.total_price)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-pos-border pt-4 space-y-2">
            <div className="flex items-center justify-between text-pos-xl font-bold">
              <span>Toplam</span>
              <span>{formatCurrency(total)}</span>
            </div>
            {paid > 0 && (
              <>
                <div className="flex items-center justify-between text-pos-success">
                  <span>Ödenen</span>
                  <span className="font-semibold">{formatCurrency(paid)}</span>
                </div>
                <div className="flex items-center justify-between text-pos-danger text-pos-xl font-bold">
                  <span>Kalan</span>
                  <span>{formatCurrency(remaining)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {payments.length > 0 && (
          <div className="pos-card p-6">
            <h3 className="text-pos-lg font-bold mb-3">Ödeme Geçmişi</h3>
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-pos-border last:border-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={p.payment_method} />
                    <span className="text-pos-xs text-pos-text-secondary">{formatTime(p.created_at)}</span>
                  </div>
                  <span className="font-bold">{formatCurrency(p.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-[400px] bg-white border-l border-pos-border p-6 flex flex-col">
        {remaining <= 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-pos-success flex items-center justify-center mb-4">
              <span className="text-white text-4xl">✓</span>
            </div>
            <h3 className="text-pos-2xl font-bold text-pos-success mb-2">Ödeme Tamamlandı</h3>
            <p className="text-pos-text-secondary mb-6">Toplam: {formatCurrency(total)}</p>
            <button onClick={() => router.push('/pos')} className="pos-btn-primary px-8">
              Masalara Dön
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-pos-lg font-bold mb-4">Ödeme Al</h3>

            <div className="mb-4">
              <label className="block text-pos-sm font-medium mb-2">Ödeme Yöntemi</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMethod('cash')}
                  className={`pos-btn text-pos-lg py-4 ${
                    method === 'cash'
                      ? 'bg-pos-success text-white'
                      : 'bg-gray-100 text-pos-text'
                  }`}
                >
                  Nakit
                </button>
                <button
                  onClick={() => setMethod('card')}
                  className={`pos-btn text-pos-lg py-4 ${
                    method === 'card'
                      ? 'bg-pos-primary text-white'
                      : 'bg-gray-100 text-pos-text'
                  }`}
                >
                  Kart
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-pos-sm font-medium mb-2">Tutar</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pos-input text-pos-2xl font-bold text-center"
                step="0.01"
                min="0"
                max={remaining}
              />
            </div>

            {quickAmounts.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {quickAmounts.map((qa) => (
                  <button
                    key={qa}
                    onClick={() => handleQuickAmount(qa)}
                    className="pos-btn-outline text-pos-sm"
                  >
                    {formatCurrency(qa)}
                  </button>
                ))}
                <button
                  onClick={() => handleQuickAmount(remaining)}
                  className="pos-btn-outline text-pos-sm col-span-2 border-pos-primary text-pos-primary"
                >
                  Tamamını Öde - {formatCurrency(remaining)}
                </button>
              </div>
            )}

            <div className="mt-auto">
              <button
                onClick={handlePayment}
                disabled={processing || !amount || parseFloat(amount) <= 0}
                className="pos-btn-success w-full text-pos-xl py-5"
              >
                {processing ? 'İşleniyor...' : `${formatCurrency(parseFloat(amount) || 0)} Ödeme Al`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
