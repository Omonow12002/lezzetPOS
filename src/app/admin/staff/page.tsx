'use client';

import { useState, useEffect, useCallback } from 'react';
import { getStaffList, createStaff, updateStaff } from '@/app/actions/staff';
import { ROLE_LABELS } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { StaffRole } from '@/types';

interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', pin: '', role: 'garson' as StaffRole });
  const [error, setError] = useState('');

  const loadStaff = useCallback(async () => {
    const data = await getStaffList();
    setStaff(data as StaffMember[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadStaff(); }, [loadStaff]);

  const handleSave = async () => {
    if (!form.name.trim()) { setError('İsim zorunludur'); return; }

    if (editingId) {
      const updateData: Record<string, unknown> = { name: form.name, role: form.role };
      if (form.pin) updateData.pin = form.pin;
      const result = await updateStaff(editingId, updateData as { name: string; role: StaffRole; pin?: string });
      if (result.error) { setError(result.error); return; }
    } else {
      if (!form.pin || form.pin.length < 4) { setError('PIN en az 4 haneli olmalıdır'); return; }
      const result = await createStaff(form.name.trim(), form.pin, form.role);
      if (result.error) { setError(result.error); return; }
    }

    setShowModal(false);
    setEditingId(null);
    setForm({ name: '', pin: '', role: 'garson' });
    setError('');
    await loadStaff();
  };

  const openEdit = (s: StaffMember) => {
    setEditingId(s.id);
    setForm({ name: s.name, pin: '', role: s.role });
    setShowModal(true);
  };

  const handleToggleActive = async (s: StaffMember) => {
    await updateStaff(s.id, { is_active: !s.is_active });
    await loadStaff();
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-pos-3xl font-bold">Personel Yönetimi</h1>
        <button
          onClick={() => {
            setEditingId(null);
            setForm({ name: '', pin: '', role: 'garson' });
            setError('');
            setShowModal(true);
          }}
          className="pos-btn-primary"
        >
          + Personel Ekle
        </button>
      </div>

      <div className="pos-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-pos-border">
            <tr>
              <th className="text-left px-6 py-4 text-pos-sm font-semibold">İsim</th>
              <th className="text-left px-6 py-4 text-pos-sm font-semibold">Rol</th>
              <th className="text-left px-6 py-4 text-pos-sm font-semibold">Durum</th>
              <th className="text-right px-6 py-4 text-pos-sm font-semibold">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pos-border">
            {staff.map((s) => (
              <tr key={s.id} className={!s.is_active ? 'opacity-50' : ''}>
                <td className="px-6 py-4 font-medium">{s.name}</td>
                <td className="px-6 py-4">
                  <span className="pos-badge bg-blue-100 text-blue-800">{ROLE_LABELS[s.role]}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`pos-badge ${s.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {s.is_active ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => openEdit(s)} className="text-pos-sm text-pos-primary font-medium">
                    Düzenle
                  </button>
                  <button onClick={() => handleToggleActive(s)} className="text-pos-sm text-pos-text-secondary font-medium">
                    {s.is_active ? 'Devre Dışı' : 'Aktif Et'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingId(null); setError(''); }}
        title={editingId ? 'Personel Düzenle' : 'Yeni Personel'}
        size="sm"
      >
        <div className="space-y-4">
          {error && <p className="text-pos-danger text-pos-sm">{error}</p>}
          <div>
            <label className="block text-pos-sm font-medium mb-1">İsim</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="pos-input"
              placeholder="Personel adı"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-pos-sm font-medium mb-1">
              PIN Kodu {editingId && '(boş bırakırsanız değişmez)'}
            </label>
            <input
              type="password"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
              className="pos-input"
              placeholder="4-6 haneli PIN"
              maxLength={6}
            />
          </div>
          <div>
            <label className="block text-pos-sm font-medium mb-1">Rol</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
              className="pos-input"
            >
              <option value="garson">Garson</option>
              <option value="mutfak">Mutfak</option>
              <option value="restoran_admin">Restoran Yöneticisi</option>
            </select>
          </div>
          <button onClick={handleSave} className="pos-btn-primary w-full">
            {editingId ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
