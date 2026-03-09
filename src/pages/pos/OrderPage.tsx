import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useOrderStore } from '../../stores/orderStore'
import { useMenuStore } from '../../stores/menuStore'
import { useTableStore } from '../../stores/tableStore'
import type { MenuItem, Modifier } from '../../types/database'
import ModifierModal from '../../components/ModifierModal'
import PaymentModal from '../../components/PaymentModal'
import OrderItemsList from '../../components/OrderItemsList'
import {
  ArrowLeft,
  Send,
  CreditCard,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react'

export default function OrderPage() {
  const { tableId } = useParams<{ tableId: string }>()
  const navigate = useNavigate()
  const { staff, restaurant } = useAuthStore()
  const {
    currentOrder,
    cart,
    fetchOrderByTable,
    createOrder,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    submitCart,
    sendToKitchen,
  } = useOrderStore()
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    getItemsByCategory,
    getModifierGroupsForItem,
    fetchMenu,
  } = useMenuStore()
  const { tables } = useTableStore()

  const [modifierItem, setModifierItem] = useState<MenuItem | null>(null)
  const [showPayment, setShowPayment] = useState(false)
  const [sending, setSending] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const table = tables.find((t) => t.id === tableId)

  useEffect(() => {
    if (restaurant?.id) {
      fetchMenu(restaurant.id)
    }
  }, [restaurant?.id, fetchMenu])

  useEffect(() => {
    if (tableId) {
      fetchOrderByTable(tableId)
    }
  }, [tableId, fetchOrderByTable])

  const handleItemClick = useCallback(
    (item: MenuItem) => {
      const groups = getModifierGroupsForItem(item.id)
      if (groups.length > 0) {
        setModifierItem(item)
      } else {
        addToCart(item)
      }
    },
    [addToCart, getModifierGroupsForItem]
  )

  const handleModifierConfirm = useCallback(
    (modifiers: Modifier[], notes: string) => {
      if (modifierItem) {
        addToCart(modifierItem, modifiers, notes)
        setModifierItem(null)
      }
    },
    [modifierItem, addToCart]
  )

  const handleSubmitAndSend = useCallback(async () => {
    if (!tableId || !staff || !restaurant) return

    setSubmitting(true)
    let orderId = currentOrder?.id

    if (!orderId) {
      const order = await createOrder(restaurant.id, tableId, staff.id)
      if (!order) {
        setSubmitting(false)
        return
      }
      orderId = order.id
    }

    const submitted = await submitCart(orderId)
    if (submitted) {
      setSending(true)
      await sendToKitchen(orderId)
      setSending(false)
    }
    setSubmitting(false)
  }, [tableId, staff, restaurant, currentOrder, createOrder, submitCart, sendToKitchen])

  const handleSendPending = useCallback(async () => {
    if (!currentOrder) return
    setSending(true)
    await sendToKitchen(currentOrder.id)
    setSending(false)
  }, [currentOrder, sendToKitchen])

  const currentItems = selectedCategory
    ? getItemsByCategory(selectedCategory)
    : []

  const pendingItems =
    currentOrder?.order_items.filter((i) => i.status === 'pending') || []

  const cartTotal = cart.reduce((sum, item) => {
    const modTotal = item.modifiers.reduce(
      (s, m) => s + Number(m.price_delta),
      0
    )
    return sum + (Number(item.menuItem.price) + modTotal) * item.quantity
  }, 0)

  const orderTotal = Number(currentOrder?.total || 0)
  const paidAmount = Number(currentOrder?.paid_amount || 0)
  const remaining = orderTotal + cartTotal - paidAmount

  return (
    <div className="h-full flex">
      {/* Left panel: Menu */}
      <div className="flex-1 flex flex-col border-r border-border overflow-hidden">
        {/* Header */}
        <div className="bg-white px-4 py-3 border-b border-border flex items-center gap-3">
          <button
            onClick={() => {
              clearCart()
              navigate('/pos/tables')
            }}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {table?.name || 'Masa'}
            </h2>
            {currentOrder && (
              <p className="text-xs text-gray-500">
                Sipariş #{currentOrder.order_number}
              </p>
            )}
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white border-b border-border px-4 py-2 flex gap-2 overflow-x-auto shrink-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div className="flex-1 overflow-auto p-4">
          {currentItems.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <ShoppingBag className="w-10 h-10 mx-auto mb-2" />
                <p>Bu kategoride ürün yok</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {currentItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className="bg-white rounded-xl p-4 border border-border hover:border-primary hover:shadow-md transition-all active:scale-95 text-left"
                >
                  <div className="font-medium text-gray-900 text-sm leading-tight">
                    {item.name}
                  </div>
                  {item.description && (
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {item.description}
                    </div>
                  )}
                  <div className="text-primary font-bold mt-2">
                    ₺{Number(item.price).toFixed(2)}
                  </div>
                  {item.spice_level > 0 && (
                    <div className="text-xs mt-1">
                      {'🌶️'.repeat(item.spice_level)}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right panel: Order */}
      <div className="w-80 lg:w-96 bg-white flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="font-bold text-gray-900">Sipariş</h3>
        </div>

        <div className="flex-1 overflow-auto">
          {/* Existing order items */}
          {currentOrder && currentOrder.order_items.length > 0 && (
            <div className="border-b border-border">
              <div className="px-4 py-2 bg-gray-50">
                <span className="text-xs font-medium text-gray-500 uppercase">
                  Mevcut Sipariş
                </span>
              </div>
              <OrderItemsList items={currentOrder.order_items} />
            </div>
          )}

          {/* Pending items warning */}
          {pendingItems.length > 0 && (
            <div className="mx-4 mt-2 p-2 bg-amber-50 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs text-amber-700">
                {pendingItems.length} ürün mutfağa gönderilmedi
              </span>
              <button
                onClick={handleSendPending}
                disabled={sending}
                className="ml-auto text-xs font-medium text-amber-700 hover:text-amber-900"
              >
                Gönder
              </button>
            </div>
          )}

          {/* Cart items */}
          {cart.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-blue-50">
                <span className="text-xs font-medium text-blue-600 uppercase">
                  Yeni Eklenenler
                </span>
              </div>
              {cart.map((item) => (
                <div
                  key={item.tempId}
                  className="px-4 py-3 border-b border-border animate-fade-in"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-sm text-gray-900">
                        {item.menuItem.name}
                      </div>
                      {item.modifiers.map((m) => (
                        <div key={m.id} className="text-xs text-gray-500">
                          • {m.name}
                          {Number(m.price_delta) > 0 &&
                            ` (+₺${Number(m.price_delta).toFixed(2)})`}
                        </div>
                      ))}
                      {item.notes && (
                        <div className="text-xs text-gray-400 italic">
                          {item.notes}
                        </div>
                      )}
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      ₺
                      {(
                        (Number(item.menuItem.price) +
                          item.modifiers.reduce(
                            (s, m) => s + Number(m.price_delta),
                            0
                          )) *
                        item.quantity
                      ).toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() =>
                        updateCartItemQuantity(
                          item.tempId,
                          item.quantity - 1
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateCartItemQuantity(
                          item.tempId,
                          item.quantity + 1
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-bold hover:bg-gray-200"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(item.tempId)}
                      className="ml-auto text-xs text-red-500 hover:text-red-700"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length === 0 &&
            (!currentOrder || currentOrder.order_items.length === 0) && (
              <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
                Ürün eklemek için menüden seçin
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 space-y-3">
          {(orderTotal > 0 || cartTotal > 0) && (
            <div className="space-y-1">
              {orderTotal > 0 && (
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Mevcut sipariş</span>
                  <span>₺{orderTotal.toFixed(2)}</span>
                </div>
              )}
              {cartTotal > 0 && (
                <div className="flex justify-between text-sm text-blue-600">
                  <span>Yeni eklenenler</span>
                  <span>₺{cartTotal.toFixed(2)}</span>
                </div>
              )}
              {paidAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Ödenen</span>
                  <span>-₺{paidAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-1 border-t border-border">
                <span>Toplam</span>
                <span>₺{remaining.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {cart.length > 0 && (
              <button
                onClick={handleSubmitAndSend}
                disabled={submitting || sending}
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary-dark transition-colors active:scale-95 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Gönderiliyor...' : 'Mutfağa Gönder'}
              </button>
            )}

            {currentOrder && orderTotal > 0 && (
              <button
                onClick={() => setShowPayment(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-success text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors active:scale-95"
              >
                <CreditCard className="w-4 h-4" />
                Ödeme Al
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modifier Modal */}
      {modifierItem && (
        <ModifierModal
          item={modifierItem}
          groups={getModifierGroupsForItem(modifierItem.id)}
          onConfirm={handleModifierConfirm}
          onClose={() => setModifierItem(null)}
        />
      )}

      {/* Payment Modal */}
      {showPayment && currentOrder && (
        <PaymentModal
          order={currentOrder}
          onClose={() => {
            setShowPayment(false)
            if (tableId) fetchOrderByTable(tableId)
          }}
        />
      )}
    </div>
  )
}
