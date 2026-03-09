'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import type { MenuItem, ModifierGroup, SelectedModifier } from '@/types';

interface Props {
  item: MenuItem;
  modifierGroups: ModifierGroup[];
  onClose: () => void;
  onAdd: (modifiers: SelectedModifier[], notes: string) => void;
}

export default function ModifierModal({ item, modifierGroups, onClose, onAdd }: Props) {
  const [selected, setSelected] = useState<Record<string, SelectedModifier[]>>({});
  const [notes, setNotes] = useState('');

  const toggleModifier = (groupId: string, mod: SelectedModifier) => {
    setSelected((prev) => {
      const current = prev[groupId] || [];
      const exists = current.find((m) => m.modifier_id === mod.modifier_id);

      if (exists) {
        return {
          ...prev,
          [groupId]: current.filter((m) => m.modifier_id !== mod.modifier_id),
        };
      }

      const group = modifierGroups.find((g) => g.id === groupId);
      if (group && group.max_selections > 0 && current.length >= group.max_selections) {
        return {
          ...prev,
          [groupId]: [...current.slice(1), mod],
        };
      }

      return {
        ...prev,
        [groupId]: [...current, mod],
      };
    });
  };

  const allModifiers = Object.values(selected).flat();
  const modifierTotal = allModifiers.reduce((sum, m) => sum + m.price_adjustment, 0);
  const totalPrice = item.price + modifierTotal;

  const handleAdd = () => {
    onAdd(allModifiers, notes);
  };

  const isModifierSelected = (groupId: string, modifierId: string) => {
    return (selected[groupId] || []).some((m) => m.modifier_id === modifierId);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="pos-card w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-pos-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-pos-xl font-bold">{item.name}</h2>
              <p className="text-pos-text-secondary">{formatCurrency(item.price)}</p>
            </div>
            <button onClick={onClose} className="pos-btn-ghost w-10 h-10 rounded-full text-pos-xl p-0">
              &times;
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-6 space-y-6">
          {modifierGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-pos-base font-semibold mb-1">{group.name}</h3>
              {group.is_required && (
                <p className="text-pos-xs text-pos-danger mb-2">Zorunlu seçim</p>
              )}
              {group.max_selections > 0 && (
                <p className="text-pos-xs text-pos-text-secondary mb-2">
                  Maks. {group.max_selections} seçim
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                {(group.modifiers || []).map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() =>
                      toggleModifier(group.id, {
                        modifier_id: mod.id,
                        modifier_name: mod.name,
                        price_adjustment: mod.price_adjustment,
                      })
                    }
                    className={`pos-btn text-pos-sm text-left px-3 py-2 ${
                      isModifierSelected(group.id, mod.id)
                        ? 'bg-pos-primary text-white'
                        : 'bg-gray-100 text-pos-text hover:bg-gray-200'
                    }`}
                  >
                    <span>{mod.name}</span>
                    {mod.price_adjustment > 0 && (
                      <span className="ml-1 opacity-70">+{formatCurrency(mod.price_adjustment)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div>
            <label className="block text-pos-base font-semibold mb-2">Not</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Özel istekler..."
              className="pos-input min-h-[60px] resize-none"
              rows={2}
            />
          </div>
        </div>

        <div className="p-6 border-t border-pos-border">
          <button onClick={handleAdd} className="pos-btn-primary w-full text-pos-lg">
            Ekle - {formatCurrency(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
