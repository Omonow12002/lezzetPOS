'use client';

import { useState, useEffect, useCallback } from 'react';
import { getTables, createTable, updateTable, deleteTable } from '@/app/actions/tables';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Table } from '@/types';

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ table_number: '', capacity: '4', section: '' });
  const [error, setError] = useState('');

  const loadTables = useCallback(async () => {
    const data = await getTables();
    setTables(data as Table[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadTables(); }, [loadTables]);

  const handleCreate = async () => {
    if (!form.table_number.trim()) {
      setError('Masa numarası zorunludur');
      return;
    }
    const result = await createTable(
      form.table_number.trim(),
      parseInt(form.capacity) || 4,
      form.section || undefined
    );
    if (result.error) {
      setError(result.error);
    } else {
      setShowModal(false);
      setForm({ table_number: '', capacity: '4', section: '' });
      setError('');
      await loadTables();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteTable(deleteId);
    setDeleteId(null);
    await loadTables();
  };

  const handleBulkCreate = async () => {
    const count = parseInt(prompt('Kaç masa eklemek istiyorsunuz?') || '0');
    if (count <= 0 || count > 100) return;

    const startNum = tables.length + 1;
    for (let i = 0; i < count; i++) {
      await createTable(String(startNum + i), 4);
    }
    await loadTables();
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-pos-3xl font-bold">Masa Yönetimi</h1>
        <div className="flex gap-3">
          <button onClick={handleBulkCreate} className="pos-btn-outline">
            Toplu Ekle
          </button>
          <button onClick={() => setShowModal(true)} className="pos-btn-primary">
            + Masa Ekle
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tables.map((table) => (
          <div key={table.id} className="pos-card p-4 text-center">
            <p className="text-pos-2xl font-bold mb-2">{table.table_number}</p>
            <StatusBadge status={table.status} />
            <p className="text-pos-xs text-pos-text-secondary mt-2">
              {table.capacity} kişilik
            </p>
            {table.section && (
              <p className="text-pos-xs text-pos-text-secondary">{table.section}</p>
            )}
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => setDeleteId(table.id)}
                disabled={table.status === 'occupied'}
                className="pos-btn text-pos-xs text-pos-danger bg-red-50 flex-1 py-1 min-h-[28px]"
              >
                Sil
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setError(''); }} title="Yeni Masa" size="sm">
        <div className="space-y-4">
          {error && <p className="text-pos-danger text-pos-sm">{error}</p>}
          <div>
            <label className="block text-pos-sm font-medium mb-1">Masa Numarası</label>
            <input
              value={form.table_number}
              onChange={(e) => setForm({ ...form, table_number: e.target.value })}
              className="pos-input"
              placeholder="Ör: 1, A1, VIP-1"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-pos-sm font-medium mb-1">Kapasite</label>
            <input
              type="number"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="pos-input"
              min="1"
            />
          </div>
          <div>
            <label className="block text-pos-sm font-medium mb-1">Bölüm</label>
            <input
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="pos-input"
              placeholder="Ör: İç Salon, Teras, Bahçe"
            />
          </div>
          <button onClick={handleCreate} className="pos-btn-primary w-full">
            Kaydet
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Masayı Sil"
        message="Bu masayı silmek istediğinize emin misiniz?"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
