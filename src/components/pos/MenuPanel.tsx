'use client';

import { useState } from 'react';
import { usePOSStore } from '@/lib/store/pos-store';
import { formatCurrency } from '@/lib/utils';
import ModifierModal from '@/components/pos/ModifierModal';
import type { Category, MenuItem, ModifierGroup } from '@/types';

interface Props {
  categories: Category[];
  menuItems: MenuItem[];
}

export default function MenuPanel({ categories, menuItems }: Props) {
  const { selectedCategory, setSelectedCategory, addToCart } = usePOSStore();
  const [modifierItem, setModifierItem] = useState<MenuItem | null>(null);

  const activeCategory = selectedCategory || categories[0]?.id;
  const filteredItems = menuItems.filter((item) => item.category_id === activeCategory);

  const handleItemClick = (item: MenuItem) => {
    if (item.modifier_groups && item.modifier_groups.length > 0) {
      setModifierItem(item);
    } else {
      addToCart({
        menu_item_id: item.id,
        menu_item_name: item.name,
        unit_price: item.price,
        quantity: 1,
        notes: '',
        modifiers: [],
      });
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex gap-2 p-3 overflow-x-auto scrollbar-thin bg-white border-b border-pos-border">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`pos-btn text-pos-sm px-4 py-2 min-h-[40px] whitespace-nowrap ${
              activeCategory === cat.id
                ? 'bg-pos-primary text-white'
                : 'bg-gray-100 text-pos-text hover:bg-gray-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        {filteredItems.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-pos-text-secondary">Bu kategoride ürün yok</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="pos-card p-4 text-left hover:border-pos-primary hover:bg-blue-50 transition-all active:scale-95 flex flex-col"
              >
                {item.image_url && (
                  <div className="w-full h-24 rounded-lg bg-gray-100 mb-2 overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <span className="text-pos-base font-semibold line-clamp-2">
                  {item.name}
                </span>
                {item.description && (
                  <span className="text-pos-xs text-pos-text-secondary mt-1 line-clamp-1">
                    {item.description}
                  </span>
                )}
                <span className="text-pos-lg font-bold text-pos-primary mt-auto pt-2">
                  {formatCurrency(item.price)}
                </span>
                {item.modifier_groups && item.modifier_groups.length > 0 && (
                  <span className="text-pos-xs text-pos-text-secondary mt-1">
                    + seçenekler
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {modifierItem && (
        <ModifierModal
          item={modifierItem}
          modifierGroups={(modifierItem.modifier_groups || []) as ModifierGroup[]}
          onClose={() => setModifierItem(null)}
          onAdd={(mods, notes) => {
            addToCart({
              menu_item_id: modifierItem.id,
              menu_item_name: modifierItem.name,
              unit_price: modifierItem.price,
              quantity: 1,
              notes,
              modifiers: mods,
            });
            setModifierItem(null);
          }}
        />
      )}
    </div>
  );
}
