'use client';

import { useState, useEffect } from 'react';
import { getDailySummary } from '@/app/actions/reports';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Summary {
  date: string;
  order_count: number;
  total_sales: number;
  cash_total: number;
  card_total: number;
}

export default function AdminDashboard({ restaurantId }: { restaurantId: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void restaurantId;
    getDailySummary().then((data) => {
      setSummary(data);
      setLoading(false);
    });
  }, [restaurantId]);

  if (loading) return <LoadingSpinner size="lg" />;

  const stats = [
    { label: 'Bugünkü Satış', value: formatCurrency(summary?.total_sales || 0), color: 'text-pos-primary' },
    { label: 'Sipariş Sayısı', value: String(summary?.order_count || 0), color: 'text-pos-success' },
    { label: 'Nakit', value: formatCurrency(summary?.cash_total || 0), color: 'text-green-600' },
    { label: 'Kart', value: formatCurrency(summary?.card_total || 0), color: 'text-blue-600' },
  ];

  return (
    <div className="p-8">
      <h1 className="text-pos-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="pos-card p-6">
            <p className="text-pos-sm text-pos-text-secondary mb-1">{stat.label}</p>
            <p className={`text-pos-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="pos-card p-6">
        <h2 className="text-pos-xl font-bold mb-4">Hızlı İşlemler</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a href="/admin/menu" className="pos-btn-primary text-center">
            Menü Düzenle
          </a>
          <a href="/admin/tables" className="pos-btn-outline text-center">
            Masa Ekle
          </a>
          <a href="/admin/staff" className="pos-btn-outline text-center">
            Personel Ekle
          </a>
          <a href="/admin/daily-closing" className="pos-btn-warning text-center">
            Gün Sonu
          </a>
        </div>
      </div>
    </div>
  );
}
