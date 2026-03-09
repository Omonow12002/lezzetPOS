import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import { TrendingUp, ShoppingBag, DollarSign } from 'lucide-react'
import { format, subDays } from 'date-fns'

interface DailyStat {
  date: string
  total: number
  count: number
}

interface TopItem {
  name: string
  count: number
  revenue: number
}

export default function ReportsPage() {
  const { restaurant } = useAuthStore()
  const [period, setPeriod] = useState<7 | 30>(7)
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([])
  const [topItems, setTopItems] = useState<TopItem[]>([])
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
  })

  useEffect(() => {
    if (!restaurant?.id) return
    fetchReport()
  }, [restaurant?.id, period])

  const fetchReport = async () => {
    if (!restaurant?.id) return

    const startDate = format(subDays(new Date(), period), 'yyyy-MM-dd')

    const { data: payments } = await supabase
      .from('payments')
      .select('amount, created_at')
      .eq('restaurant_id', restaurant.id)
      .gte('created_at', `${startDate}T00:00:00`)

    const { data: orders } = await supabase
      .from('orders')
      .select('id, total, created_at')
      .eq('restaurant_id', restaurant.id)
      .neq('status', 'cancelled')
      .gte('created_at', `${startDate}T00:00:00`)

    const { data: items } = await supabase
      .from('order_items')
      .select(`
        quantity,
        total_price,
        menu_item:menu_items(name),
        order:orders!inner(restaurant_id, created_at, status)
      `)
      .eq('order.restaurant_id', restaurant.id)
      .neq('order.status', 'cancelled')
      .gte('order.created_at', `${startDate}T00:00:00`)

    if (payments) {
      const totalRevenue = payments.reduce((s, p) => s + Number(p.amount), 0)
      const totalOrders = orders?.length || 0
      setSummary({
        totalRevenue,
        totalOrders,
        avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      })

      const byDate = new Map<string, DailyStat>()
      for (let i = 0; i < period; i++) {
        const d = format(subDays(new Date(), i), 'yyyy-MM-dd')
        byDate.set(d, { date: d, total: 0, count: 0 })
      }
      for (const p of payments) {
        const d = format(new Date(p.created_at), 'yyyy-MM-dd')
        const stat = byDate.get(d)
        if (stat) {
          stat.total += Number(p.amount)
          stat.count++
        }
      }
      setDailyStats(
        Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
      )
    }

    if (items) {
      const itemMap = new Map<string, TopItem>()
      for (const i of items) {
        const name = (i.menu_item as any)?.name || 'Bilinmeyen'
        const existing = itemMap.get(name) || { name, count: 0, revenue: 0 }
        existing.count += i.quantity
        existing.revenue += Number(i.total_price)
        itemMap.set(name, existing)
      }
      setTopItems(
        Array.from(itemMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10)
      )
    }
  }

  const maxDailyTotal = Math.max(1, ...dailyStats.map((d) => d.total))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Raporlar</h1>
        <div className="flex gap-2">
          {[7, 30].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p as 7 | 30)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                period === p
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {p} gün
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">Toplam Gelir</span>
          </div>
          <div className="text-2xl font-bold">
            ₺{summary.totalRevenue.toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">Toplam Sipariş</span>
          </div>
          <div className="text-2xl font-bold">{summary.totalOrders}</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">Ort. Sipariş Tutarı</span>
          </div>
          <div className="text-2xl font-bold">
            ₺{summary.avgOrderValue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Daily Chart */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Günlük Satışlar</h2>
        <div className="flex items-end gap-1 h-48">
          {dailyStats.map((stat) => (
            <div key={stat.date} className="flex-1 flex flex-col items-center">
              <div className="w-full flex flex-col items-center flex-1 justify-end">
                <div className="text-xs text-gray-500 mb-1">
                  {stat.total > 0 ? `₺${Math.round(stat.total)}` : ''}
                </div>
                <div
                  className="w-full max-w-8 bg-primary rounded-t-md transition-all"
                  style={{
                    height: `${(stat.total / maxDailyTotal) * 100}%`,
                    minHeight: stat.total > 0 ? '4px' : '0px',
                  }}
                />
              </div>
              <div className="text-xs text-gray-400 mt-2 -rotate-45 origin-left">
                {format(new Date(stat.date), 'dd/MM')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Items */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold mb-4">En Çok Satan Ürünler</h2>
        <div className="space-y-3">
          {topItems.map((item, idx) => (
            <div
              key={item.name}
              className="flex items-center justify-between py-2"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-gray-100 text-xs font-bold flex items-center justify-center text-gray-500">
                  {idx + 1}
                </span>
                <span className="font-medium text-sm">{item.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {item.count} adet
                </span>
                <span className="text-sm font-semibold">
                  ₺{item.revenue.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
          {topItems.length === 0 && (
            <div className="text-center text-gray-400 py-4">
              Bu dönemde satış verisi yok
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
