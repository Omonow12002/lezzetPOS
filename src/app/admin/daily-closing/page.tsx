'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDailySummary, closeDailyReport } from '@/app/actions/reports';
import { formatCurrency } from '@/lib/utils';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function DailyClosingPage() {
  const [summary, setSummary] = useState<{
    date: string; order_count: number;
    total_sales: number; cash_total: number; card_total: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [closing, setClosing] = useState(false);
  const [result, setResult] = useState<{ success?: boolean; error?: string } | null>(null);

  const loadSummary = useCallback(async () => {
    const data = await getDailySummary();
    setSummary(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadSummary(); }, [loadSummary]);

  const handleClose = async () => {
    setClosing(true);
    const res = await closeDailyReport();
    setResult(res);
    setShowConfirm(false);
    setClosing(false);
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-pos-3xl font-bold mb-6">Gün Sonu Kapanışı</h1>

      {result?.success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-pos-success font-medium">
          Gün sonu başarıyla kapatıldı
        </div>
      )}
      {result?.error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-pos-danger font-medium">
          {result.error}
        </div>
      )}

      {summary && (
        <div className="pos-card p-8">
          <h2 className="text-pos-2xl font-bold mb-6 text-center">
            {new Date(summary.date).toLocaleDateString('tr-TR', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </h2>

          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between py-3 border-b border-pos-border">
              <span className="text-pos-lg">Toplam Satış</span>
              <span className="text-pos-2xl font-bold text-pos-primary">{formatCurrency(summary.total_sales)}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-pos-border">
              <span className="text-pos-lg">Nakit Toplam</span>
              <span className="text-pos-xl font-bold text-green-600">{formatCurrency(summary.cash_total)}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-pos-border">
              <span className="text-pos-lg">Kart Toplam</span>
              <span className="text-pos-xl font-bold text-blue-600">{formatCurrency(summary.card_total)}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-pos-lg">Sipariş Sayısı</span>
              <span className="text-pos-xl font-bold">{summary.order_count}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => window.print()} className="pos-btn-outline flex-1">
              Yazdır
            </button>
            <button onClick={() => setShowConfirm(true)} className="pos-btn-warning flex-1">
              Günü Kapat
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirm}
        title="Gün Sonu Kapanışı"
        message="Bugünü kapatmak istediğinize emin misiniz? Bu işlem geri alınamaz."
        confirmText={closing ? 'Kapatılıyor...' : 'Evet, Kapat'}
        variant="warning"
        onConfirm={handleClose}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
