'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getTables } from '@/app/actions/tables';
import StatusBadge from '@/components/ui/StatusBadge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Table } from '@/types';

export default function TableGrid({ restaurantId }: { restaurantId: string }) {
  const router = useRouter();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'available' | 'occupied'>('all');

  const loadTables = useCallback(async () => {
    const data = await getTables(restaurantId);
    setTables(data);
    setLoading(false);
  }, [restaurantId]);

  useEffect(() => {
    loadTables();
    const interval = setInterval(loadTables, 10000);
    return () => clearInterval(interval);
  }, [loadTables]);

  const filteredTables = tables.filter((t) => {
    if (filter === 'available') return t.status === 'available';
    if (filter === 'occupied') return t.status === 'occupied';
    return true;
  });

  const counts = {
    all: tables.length,
    available: tables.filter((t) => t.status === 'available').length,
    occupied: tables.filter((t) => t.status === 'occupied').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-pos-2xl font-bold">Masalar</h2>
        <div className="flex gap-2 ml-auto">
          {(['all', 'available', 'occupied'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`pos-btn text-pos-sm px-4 py-2 min-h-[40px] ${
                filter === f
                  ? 'bg-pos-primary text-white'
                  : 'bg-white text-pos-text border border-pos-border'
              }`}
            >
              {f === 'all' ? 'Tümü' : f === 'available' ? 'Boş' : 'Dolu'}
              <span className="ml-1 opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
      </div>

      {filteredTables.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-pos-xl text-pos-text-secondary mb-2">Masa bulunamadı</p>
            <p className="text-pos-sm text-pos-text-secondary">
              Yönetim panelinden masa ekleyin
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 overflow-y-auto flex-1 scrollbar-thin">
          {filteredTables.map((table) => (
            <button
              key={table.id}
              onClick={() => router.push(`/pos/table/${table.id}`)}
              className={`pos-card p-4 flex flex-col items-center justify-center min-h-[120px] transition-all active:scale-95 ${
                table.status === 'occupied'
                  ? 'border-2 border-pos-danger bg-red-50'
                  : table.status === 'reserved'
                  ? 'border-2 border-pos-warning bg-amber-50'
                  : 'border-2 border-transparent hover:border-pos-primary hover:bg-blue-50'
              }`}
            >
              <span className="text-pos-2xl font-bold mb-2">
                {table.table_number}
              </span>
              <StatusBadge status={table.status} />
              {table.section && (
                <span className="text-pos-xs text-pos-text-secondary mt-1">
                  {table.section}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
