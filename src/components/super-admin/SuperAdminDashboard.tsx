'use client';

import { useState, useEffect } from 'react';
import { getPlatformStats } from '@/app/actions/super-admin';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<{
    total_restaurants: number;
    active_restaurants: number;
    today_revenue: number;
    today_orders: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlatformStats().then((data) => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  const cards = [
    { label: 'Toplam Restoran', value: String(stats?.total_restaurants || 0), color: 'text-blue-400' },
    { label: 'Aktif Restoran', value: String(stats?.active_restaurants || 0), color: 'text-green-400' },
    { label: 'Bugünkü Gelir', value: formatCurrency(stats?.today_revenue || 0), color: 'text-yellow-400' },
    { label: 'Bugünkü Sipariş', value: String(stats?.today_orders || 0), color: 'text-purple-400' },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Platform Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
            <p className="text-sm text-gray-400 mb-1">{card.label}</p>
            <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
