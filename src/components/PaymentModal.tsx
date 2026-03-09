import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import { useOrderStore } from '../stores/orderStore'
import type { OrderWithItems } from '../types/database'
import { X, Banknote, CreditCard, Split, Check } from 'lucide-react'

interface Props {
  order: OrderWithItems
  onClose: () => void
}

export default function PaymentModal({ order, onClose }: Props) {
  const navigate = useNavigate()
  const { staff, restaurant } = useAuthStore()
  const { updateOrderStatus } = useOrderStore()
  const [method, setMethod] = useState<'cash' | 'card' | 'split'>('cash')
  const [amount, setAmount] = useState('')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)

  const total = Number(order.total)
  const paid = Number(order.paid_amount)
  const remaining = total - paid

  const quickAmounts = [
    remaining,
    Math.ceil(remaining / 100) * 100,
    Math.ceil(remaining / 50) * 50,
    50,
    100,
    200,
    500,
  ].filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
    .slice(0, 6)

  const handlePayment = useCallback(async () => {
    if (!staff || !restaurant) return
    const payAmount = parseFloat(amount) || remaining

    if (payAmount <= 0) return

    setProcessing(true)

    const { error } = await supabase.from('payments').insert({
      order_id: order.id,
      restaurant_id: restaurant.id,
      staff_id: staff.id,
      amount: Math.min(payAmount, remaining),
      method,
      reference: null,
    })

    if (error) {
      setProcessing(false)
      return
    }

    const newPaid = paid + Math.min(payAmount, remaining)
    await supabase
      .from('orders')
      .update({ paid_amount: newPaid })
      .eq('id', order.id)

    if (newPaid >= total) {
      await updateOrderStatus(order.id, 'closed')
      setSuccess(true)
      setTimeout(() => {
        onClose()
        navigate('/pos/tables')
      }, 1500)
    } else {
      setProcessing(false)
      onClose()
    }
  }, [amount, remaining, method, staff, restaurant, order, paid, total, updateOrderStatus, onClose, navigate])

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-12 text-center animate-slide-up">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Ödeme Alındı</h3>
          <p className="text-gray-500 mt-1">Masa kapatılıyor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg animate-slide-up">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Ödeme</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Toplam</span>
              <span className="font-medium">₺{total.toFixed(2)}</span>
            </div>
            {paid > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Ödenen</span>
                <span className="font-medium text-green-600">
                  -₺{paid.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
              <span>Kalan</span>
              <span className="text-primary">₺{remaining.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              Ödeme Yöntemi
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'cash' as const, icon: Banknote, label: 'Nakit' },
                { key: 'card' as const, icon: CreditCard, label: 'Kart' },
                { key: 'split' as const, icon: Split, label: 'Bölüşme' },
              ].map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMethod(m.key)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                    method === m.key
                      ? 'border-primary bg-blue-50'
                      : 'border-border hover:border-gray-300'
                  }`}
                >
                  <m.icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Tutar</h4>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`₺${remaining.toFixed(2)}`}
              className="w-full px-4 py-3 rounded-xl border border-border text-lg font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {quickAmounts.map((qa) => (
                <button
                  key={qa}
                  onClick={() => setAmount(qa.toString())}
                  className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  ₺{qa.toFixed(0)}
                </button>
              ))}
            </div>
          </div>

          {/* Change */}
          {parseFloat(amount) > remaining && (
            <div className="bg-amber-50 rounded-xl p-4">
              <div className="flex justify-between text-amber-700">
                <span className="font-medium">Para Üstü</span>
                <span className="font-bold">
                  ₺{(parseFloat(amount) - remaining).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200"
          >
            İptal
          </button>
          <button
            onClick={handlePayment}
            disabled={processing}
            className="flex-1 py-3 rounded-xl bg-success text-white font-medium hover:bg-green-700 transition-colors active:scale-95 disabled:opacity-50"
          >
            {processing
              ? 'İşleniyor...'
              : `₺${(parseFloat(amount) || remaining).toFixed(2)} Ödeme Al`}
          </button>
        </div>
      </div>
    </div>
  )
}
