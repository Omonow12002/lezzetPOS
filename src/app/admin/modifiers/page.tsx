'use client';

import { useState, useEffect, useCallback } from 'react';
import { getModifierGroups, createModifierGroup } from '@/app/actions/menu';
import { formatCurrency } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { ModifierGroup } from '@/types';

export default function ModifiersPage() {
  const [groups, setGroups] = useState<ModifierGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    is_required: false,
    max_selections: 0,
    modifiers: [{ name: '', price_adjustment: 0 }],
  });
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    const data = await getModifierGroups();
    setGroups(data as ModifierGroup[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAddModifier = () => {
    setForm({
      ...form,
      modifiers: [...form.modifiers, { name: '', price_adjustment: 0 }],
    });
  };

  const handleRemoveModifier = (idx: number) => {
    setForm({
      ...form,
      modifiers: form.modifiers.filter((_, i) => i !== idx),
    });
  };

  const handleModifierChange = (idx: number, field: string, value: string | number) => {
    const updated = [...form.modifiers];
    updated[idx] = { ...updated[idx], [field]: value };
    setForm({ ...form, modifiers: updated });
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError('Grup adı zorunludur');
      return;
    }

    const validModifiers = form.modifiers.filter((m) => m.name.trim());
    if (validModifiers.length === 0) {
      setError('En az bir seçenek ekleyin');
      return;
    }

    const result = await createModifierGroup({
      name: form.name.trim(),
      is_required: form.is_required,
      max_selections: form.max_selections,
      modifiers: validModifiers.map((m) => ({
        name: m.name.trim(),
        price_adjustment: Number(m.price_adjustment) || 0,
      })),
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    setShowModal(false);
    setForm({
      name: '',
      is_required: false,
      max_selections: 0,
      modifiers: [{ name: '', price_adjustment: 0 }],
    });
    setError('');
    await loadData();
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-pos-3xl font-bold">Seçenek Grupları</h1>
        <button onClick={() => setShowModal(true)} className="pos-btn-primary">
          + Grup Ekle
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <div key={group.id} className="pos-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-pos-lg">{group.name}</h3>
              {group.is_required && (
                <span className="pos-badge bg-red-100 text-red-800">Zorunlu</span>
              )}
            </div>
            {group.max_selections > 0 && (
              <p className="text-pos-xs text-pos-text-secondary mb-2">
                Maks. {group.max_selections} seçim
              </p>
            )}
            <div className="space-y-1">
              {(group.modifiers || []).map((mod) => (
                <div key={mod.id} className="flex items-center justify-between py-1 text-pos-sm">
                  <span>{mod.name}</span>
                  {mod.price_adjustment > 0 && (
                    <span className="text-pos-primary font-medium">
                      +{formatCurrency(mod.price_adjustment)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setError(''); }} title="Yeni Seçenek Grubu" size="md">
        <div className="space-y-4">
          {error && <p className="text-pos-danger text-pos-sm">{error}</p>}

          <div>
            <label className="block text-pos-sm font-medium mb-1">Grup Adı</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="pos-input"
              placeholder="Ör: Ekstra Seçenekler"
              autoFocus
            />
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_required}
                onChange={(e) => setForm({ ...form, is_required: e.target.checked })}
                className="w-5 h-5"
              />
              <span className="text-pos-sm">Zorunlu seçim</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-pos-sm">Maks. seçim:</span>
              <input
                type="number"
                value={form.max_selections}
                onChange={(e) => setForm({ ...form, max_selections: parseInt(e.target.value) || 0 })}
                className="pos-input w-20 py-1"
                min="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-2">Seçenekler</label>
            <div className="space-y-2">
              {form.modifiers.map((mod, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={mod.name}
                    onChange={(e) => handleModifierChange(idx, 'name', e.target.value)}
                    className="pos-input flex-1"
                    placeholder="Seçenek adı"
                  />
                  <input
                    type="number"
                    value={mod.price_adjustment}
                    onChange={(e) => handleModifierChange(idx, 'price_adjustment', parseFloat(e.target.value) || 0)}
                    className="pos-input w-28"
                    placeholder="Fiyat farkı"
                    step="0.01"
                  />
                  {form.modifiers.length > 1 && (
                    <button
                      onClick={() => handleRemoveModifier(idx)}
                      className="text-pos-danger px-2"
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={handleAddModifier} className="text-pos-primary text-pos-sm font-medium mt-2">
              + Seçenek Ekle
            </button>
          </div>

          <button onClick={handleSave} className="pos-btn-primary w-full mt-4">
            Kaydet
          </button>
        </div>
      </Modal>
    </div>
  );
}
