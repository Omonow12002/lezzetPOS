'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDailySummary, getDailyClosings } from '@/app/actions/reports';
import { formatCurrency, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { DailyClosing } from '@/types';

export default function ReportsPage() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState<{
    date: string; order_count: number;
    total_sales: number; cash_total: number; card_total: number;
  } | null>(null);
  const [closings, setClosings] = useState<DailyClosing[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [summaryData, closingData] = await Promise.all([
      getDailySummary(date),
      getDailyClosings(),
    ]);
    setSummary(summaryData);
    setClosings(closingData as DailyClosing[]);
    setLoading(false);
  }, [date]);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <h1 className="text-pos-3xl font-bold mb-6">Raporlar</h1>

      <div className="mb-6">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="pos-input w-auto"
        />
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="pos-card p-6">
            <p className="text-pos-sm text-pos-text-secondary">Toplam Satış</p>
            <p className="text-pos-3xl font-bold text-pos-primary">{formatCurrency(summary.total_sales)}</p>
          </div>
          <div className="pos-card p-6">
            <p className="text-pos-sm text-pos-text-secondary">Sipariş Sayısı</p>
            <p className="text-pos-3xl font-bold">{summary.order_count}</p>
          </div>
          <div className="pos-card p-6">
            <p className="text-pos-sm text-pos-text-secondary">Nakit</p>
            <p className="text-pos-3xl font-bold text-green-600">{formatCurrency(summary.cash_total)}</p>
          </div>
          <div className="pos-card p-6">
            <p className="text-pos-sm text-pos-text-secondary">Kart</p>
            <p className="text-pos-3xl font-bold text-blue-600">{formatCurrency(summary.card_total)}</p>
          </div>
        </div>
      )}

      <div className="pos-card overflow-hidden">
        <div className="p-6 border-b border-pos-border">
          <h2 className="text-pos-xl font-bold">Gün Sonu Geçmişi</h2>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-pos-border">
            <tr>
              <th className="text-left px-6 py-3 text-pos-sm font-semibold">Tarih</th>
              <th className="text-right px-6 py-3 text-pos-sm font-semibold">Toplam</th>
              <th className="text-right px-6 py-3 text-pos-sm font-semibold">Nakit</th>
              <th className="text-right px-6 py-3 text-pos-sm font-semibold">Kart</th>
              <th className="text-right px-6 py-3 text-pos-sm font-semibold">Sipariş</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pos-border">
            {closings.map((c) => (
              <tr key={c.id}>
                <td className="px-6 py-4 font-medium">{formatDate(c.closing_date)}</td>
                <td className="px-6 py-4 text-right font-semibold">{formatCurrency(c.total_sales)}</td>
                <td className="px-6 py-4 text-right text-green-600">{formatCurrency(c.cash_total)}</td>
                <td className="px-6 py-4 text-right text-blue-600">{formatCurrency(c.card_total)}</td>
                <td className="px-6 py-4 text-right">{c.order_count}</td>
              </tr>
            ))}
            {closings.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-pos-text-secondary">
                  Henüz gün sonu kaydı yok
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
