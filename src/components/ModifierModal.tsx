import { useState } from 'react'
import type { MenuItem, Modifier, ModifierGroup } from '../types/database'
import { X } from 'lucide-react'

interface Props {
  item: MenuItem
  groups: (ModifierGroup & { modifiers: Modifier[] })[]
  onConfirm: (modifiers: Modifier[], notes: string) => void
  onClose: () => void
}

export default function ModifierModal({ item, groups, onConfirm, onClose }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [notes, setNotes] = useState('')

  const toggleModifier = (modifier: Modifier) => {
    const next = new Set(selected)
    if (next.has(modifier.id)) {
      next.delete(modifier.id)
    } else {
      next.add(modifier.id)
    }
    setSelected(next)
  }

  const handleConfirm = () => {
    const allModifiers = groups.flatMap((g) => g.modifiers)
    const selectedMods = allModifiers.filter((m) => selected.has(m.id))
    onConfirm(selectedMods, notes)
  }

  const selectedModifiers = groups
    .flatMap((g) => g.modifiers)
    .filter((m) => selected.has(m.id))
  const extraPrice = selectedModifiers.reduce(
    (sum, m) => sum + Number(m.price_delta),
    0
  )
  const totalPrice = Number(item.price) + extraPrice

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col animate-slide-up">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
            <p className="text-sm text-primary font-medium">
              ₺{totalPrice.toFixed(2)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {groups.map((group) => (
            <div key={group.id}>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                {group.name}
                {group.is_required && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </h4>
              <div className="space-y-2">
                {group.modifiers.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => toggleModifier(mod)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${
                      selected.has(mod.id)
                        ? 'border-primary bg-blue-50'
                        : 'border-border hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          selected.has(mod.id)
                            ? 'border-primary bg-primary'
                            : 'border-gray-300'
                        }`}
                      >
                        {selected.has(mod.id) && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {mod.name}
                      </span>
                    </div>
                    {Number(mod.price_delta) !== 0 && (
                      <span
                        className={`text-sm font-medium ${
                          Number(mod.price_delta) > 0
                            ? 'text-orange-600'
                            : 'text-green-600'
                        }`}
                      >
                        {Number(mod.price_delta) > 0 ? '+' : ''}₺
                        {Number(mod.price_delta).toFixed(2)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Notlar
            </h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Mutfak notu ekleyin..."
              className="w-full px-4 py-3 rounded-xl border border-border text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
          >
            İptal
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors active:scale-95"
          >
            Ekle — ₺{totalPrice.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  )
}
