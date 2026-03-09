import { useState, useEffect } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import type { DailyClosing } from '../../types/database'
import { Calendar, Printer, Check } from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

export default function DailyClosingPage() {
  const { restaurant, staff } = useAuthStore()
  const [closings, setClosings] = useState<DailyClosing[]>([])
  const [todayStats, setTodayStats] = useState({
    totalSales: 0,
    cashTotal: 0,
    cardTotal: 0,
    orderCount: 0,
  })
  const [closing, setClosing] = useState(false)
  const [alreadyClosed, setAlreadyClosed] = useState(false)

  const today = format(new Date(), 'yyyy-MM-dd')

  const fetchData = async () => {
    if (!restaurant?.id) return

    const { data: closingData } = await supabase
      .from('daily_closings')
      .select('*')
      .eq('restaurant_id', restaurant.id)
      .order('closing_date', { ascending: false })
      .limit(30)

    if (closingData) {
      setClosings(closingData)
      setAlreadyClosed(closingData.some((c) => c.closing_date === today))
    }

    const startOfDay = `${today}T00:00:00`
    const endOfDay = `${today}T23:59:59`

    const { data: payments } = await supabase
      .from('payments')
      .select('amount, method')
      .eq('restaurant_id', restaurant.id)
      .gte('created_at', startOfDay)
      .lte('created_at', endOfDay)

    const { count: orderCount } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('restaurant_id', restaurant.id)
      .gte('created_at', startOfDay)
      .lte('created_at', endOfDay)
      .neq('status', 'cancelled')

    if (payments) {
      const cashTotal = payments
        .filter((p) => p.method === 'cash')
        .reduce((sum, p) => sum + Number(p.amount), 0)
      const cardTotal = payments
        .filter((p) => p.method === 'card')
        .reduce((sum, p) => sum + Number(p.amount), 0)
      const splitTotal = payments
        .filter((p) => p.method === 'split')
        .reduce((sum, p) => sum + Number(p.amount), 0)

      setTodayStats({
        totalSales: cashTotal + cardTotal + splitTotal,
        cashTotal: cashTotal + splitTotal / 2,
        cardTotal: cardTotal + splitTotal / 2,
        orderCount: orderCount || 0,
      })
    }
  }

  useEffect(() => {
    fetchData()
  }, [restaurant?.id])

  const handleCloseDay = async () => {
    if (!restaurant?.id || !staff?.id || alreadyClosed) return
    if (!confirm('Günü kapatmak istediğinize emin misiniz?')) return

    setClosing(true)

    const { error } = await supabase.from('daily_closings').insert({
      restaurant_id: restaurant.id,
      staff_id: staff.id,
      closing_date: today,
      total_sales: todayStats.totalSales,
      cash_total: todayStats.cashTotal,
      card_total: todayStats.cardTotal,
      order_count: todayStats.orderCount,
    })

    if (!error) {
      setAlreadyClosed(true)
      fetchData()
    }
    setClosing(false)
  }

  const handlePrintReceipt = (c: DailyClosing) => {
    const receipt = `
═══════════════════════════
     GÜN SONU RAPORU
═══════════════════════════

Tarih: ${format(new Date(c.closing_date), 'dd MMMM yyyy', { locale: tr })}
Restoran: ${restaurant?.name}

───────────────────────────
Toplam Satış:  ₺${Number(c.total_sales).toFixed(2)}
Nakit:         ₺${Number(c.cash_total).toFixed(2)}
Kart:          ₺${Number(c.card_total).toFixed(2)}
Sipariş Sayısı: ${c.order_count}
───────────────────────────

Kapatan: ${staff?.name}
Saat: ${format(new Date(c.created_at), 'HH:mm')}

═══════════════════════════`

    const w = window.open('', '_blank', 'width=350,height=500')
    if (w) {
      w.document.write(
        `<pre style="font-family:monospace;font-size:13px;">${receipt}</pre>`
      )
      w.document.close()
      w.print()
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Gün Sonu</h1>

      {/* Today Summary */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Bugünkü Özet</h2>
            <p className="text-sm text-gray-500">
              {format(new Date(), 'dd MMMM yyyy, EEEE', { locale: tr })}
            </p>
          </div>
          {alreadyClosed ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg text-green-600">
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">Gün Kapatıldı</span>
            </div>
          ) : (
            <button
              onClick={handleCloseDay}
              disabled={closing}
              className="flex items-center gap-2 px-6 py-3 bg-danger text-white rounded-xl font-medium hover:bg-red-700 transition-colors active:scale-95 disabled:opacity-50"
            >
              <Calendar className="w-4 h-4" />
              {closing ? 'Kapatılıyor...' : 'Günü Kapat'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-blue-700">
              ₺{todayStats.totalSales.toFixed(2)}
            </div>
            <div className="text-sm text-blue-600 mt-1">Toplam Satış</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-green-700">
              ₺{todayStats.cashTotal.toFixed(2)}
            </div>
            <div className="text-sm text-green-600 mt-1">Nakit</div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-purple-700">
              ₺{todayStats.cardTotal.toFixed(2)}
            </div>
            <div className="text-sm text-purple-600 mt-1">Kart</div>
          </div>
          <div className="bg-orange-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-orange-700">
              {todayStats.orderCount}
            </div>
            <div className="text-sm text-orange-600 mt-1">Sipariş</div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold">Geçmiş Kapanışlar</h2>
        </div>
        <div className="divide-y divide-border">
          {closings.map((c) => (
            <div
              key={c.id}
              className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
            >
              <div>
                <div className="font-medium text-sm">
                  {format(new Date(c.closing_date), 'dd MMMM yyyy, EEEE', {
                    locale: tr,
                  })}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {c.order_count} sipariş
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="font-bold text-sm">
                    ₺{Number(c.total_sales).toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">
                    Nakit: ₺{Number(c.cash_total).toFixed(2)} | Kart: ₺
                    {Number(c.card_total).toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => handlePrintReceipt(c)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                  title="Yazdır"
                >
                  <Printer className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
          ))}
          {closings.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              Henüz gün kapatılmamış
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
