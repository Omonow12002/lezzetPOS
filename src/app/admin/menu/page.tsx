'use client';

import { useState, useEffect, useCallback } from 'react';
import { getCategories, getMenuItems, getModifierGroups, createCategory, createMenuItem, updateMenuItem } from '@/app/actions/menu';
import { formatCurrency, SPICE_LABELS } from '@/lib/utils';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Category, MenuItem, ModifierGroup } from '@/types';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [modifierGroups, setModifierGroups] = useState<ModifierGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const [categoryName, setCategoryName] = useState('');
  const [itemForm, setItemForm] = useState({
    name: '', description: '', price: '', category_id: '',
    ingredients: '', allergens: '', spice_level: 'none',
    portion_info: '', kitchen_notes: '', image_url: '',
    modifier_group_ids: [] as string[],
  });

  const loadData = useCallback(async () => {
    const [cats, items, mods] = await Promise.all([
      getCategories(),
      getMenuItems(),
      getModifierGroups(),
    ]);
    setCategories(cats as Category[]);
    setMenuItems(items as MenuItem[]);
    setModifierGroups(mods as ModifierGroup[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreateCategory = async () => {
    if (!categoryName.trim()) return;
    const result = await createCategory(categoryName.trim(), categories.length);
    if (result.success) {
      setCategoryName('');
      setShowCategoryModal(false);
      await loadData();
    }
  };

  const handleSaveItem = async () => {
    if (!itemForm.name || !itemForm.price || !itemForm.category_id) return;

    const data = {
      name: itemForm.name,
      description: itemForm.description || undefined,
      price: parseFloat(itemForm.price),
      category_id: itemForm.category_id,
      ingredients: itemForm.ingredients || undefined,
      allergens: itemForm.allergens || undefined,
      spice_level: itemForm.spice_level,
      portion_info: itemForm.portion_info || undefined,
      kitchen_notes: itemForm.kitchen_notes || undefined,
      image_url: itemForm.image_url || undefined,
      modifier_group_ids: itemForm.modifier_group_ids,
    };

    if (editItem) {
      await updateMenuItem(editItem.id, data);
    } else {
      await createMenuItem(data);
    }

    resetItemForm();
    setShowItemModal(false);
    setEditItem(null);
    await loadData();
  };

  const openEditItem = (item: MenuItem) => {
    setEditItem(item);
    setItemForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      category_id: item.category_id,
      ingredients: item.ingredients || '',
      allergens: item.allergens || '',
      spice_level: item.spice_level || 'none',
      portion_info: item.portion_info || '',
      kitchen_notes: item.kitchen_notes || '',
      image_url: item.image_url || '',
      modifier_group_ids: (item.modifier_groups || []).map((mg) => mg.id),
    });
    setShowItemModal(true);
  };

  const resetItemForm = () => {
    setItemForm({
      name: '', description: '', price: '', category_id: '',
      ingredients: '', allergens: '', spice_level: 'none',
      portion_info: '', kitchen_notes: '', image_url: '',
      modifier_group_ids: [],
    });
  };

  const handleToggleActive = async (item: MenuItem) => {
    await updateMenuItem(item.id, { is_active: !item.is_active });
    await loadData();
  };

  const filteredItems = selectedCategory
    ? menuItems.filter((i) => i.category_id === selectedCategory)
    : menuItems;

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-pos-3xl font-bold">Menü Yönetimi</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowCategoryModal(true)} className="pos-btn-outline">
            + Kategori
          </button>
          <button
            onClick={() => { resetItemForm(); setEditItem(null); setShowItemModal(true); }}
            className="pos-btn-primary"
          >
            + Ürün Ekle
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setSelectedCategory('')}
          className={`pos-btn text-pos-sm px-4 py-2 min-h-[40px] ${
            !selectedCategory ? 'bg-pos-primary text-white' : 'bg-white text-pos-text border border-pos-border'
          }`}
        >
          Tümü ({menuItems.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`pos-btn text-pos-sm px-4 py-2 min-h-[40px] ${
              selectedCategory === cat.id ? 'bg-pos-primary text-white' : 'bg-white text-pos-text border border-pos-border'
            }`}
          >
            {cat.name} ({menuItems.filter((i) => i.category_id === cat.id).length})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div key={item.id} className={`pos-card p-4 ${!item.is_active ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-bold text-pos-lg">{item.name}</h3>
                {item.description && (
                  <p className="text-pos-xs text-pos-text-secondary">{item.description}</p>
                )}
              </div>
              <span className="text-pos-lg font-bold text-pos-primary">
                {formatCurrency(item.price)}
              </span>
            </div>
            {item.spice_level && item.spice_level !== 'none' && (
              <p className="text-pos-xs mb-1">🌶 {SPICE_LABELS[item.spice_level]}</p>
            )}
            {item.allergens && (
              <p className="text-pos-xs text-pos-warning mb-1">⚠ {item.allergens}</p>
            )}
            <div className="flex gap-2 mt-3">
              <button onClick={() => openEditItem(item)} className="pos-btn-outline text-pos-xs flex-1 py-1 min-h-[32px]">
                Düzenle
              </button>
              <button
                onClick={() => handleToggleActive(item)}
                className={`pos-btn text-pos-xs flex-1 py-1 min-h-[32px] ${
                  item.is_active ? 'bg-red-50 text-pos-danger' : 'bg-green-50 text-pos-success'
                }`}
              >
                {item.is_active ? 'Devre Dışı' : 'Aktif Et'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title="Yeni Kategori" size="sm">
        <div className="space-y-4">
          <input
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Kategori adı"
            className="pos-input"
            autoFocus
          />
          <button onClick={handleCreateCategory} className="pos-btn-primary w-full">
            Kaydet
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={showItemModal}
        onClose={() => { setShowItemModal(false); setEditItem(null); }}
        title={editItem ? 'Ürün Düzenle' : 'Yeni Ürün'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-pos-sm font-medium mb-1">Ürün Adı *</label>
              <input
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                className="pos-input"
                placeholder="Ör: Adana Dürüm"
              />
            </div>
            <div>
              <label className="block text-pos-sm font-medium mb-1">Fiyat *</label>
              <input
                type="number"
                value={itemForm.price}
                onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                className="pos-input"
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-1">Kategori *</label>
            <select
              value={itemForm.category_id}
              onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
              className="pos-input"
            >
              <option value="">Kategori seçin</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-1">Açıklama</label>
            <textarea
              value={itemForm.description}
              onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              className="pos-input"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-pos-sm font-medium mb-1">Malzemeler</label>
              <input
                value={itemForm.ingredients}
                onChange={(e) => setItemForm({ ...itemForm, ingredients: e.target.value })}
                className="pos-input"
                placeholder="Ör: Et, soğan, biber"
              />
            </div>
            <div>
              <label className="block text-pos-sm font-medium mb-1">Alerjenler</label>
              <input
                value={itemForm.allergens}
                onChange={(e) => setItemForm({ ...itemForm, allergens: e.target.value })}
                className="pos-input"
                placeholder="Ör: Gluten, süt"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-pos-sm font-medium mb-1">Acı Seviyesi</label>
              <select
                value={itemForm.spice_level}
                onChange={(e) => setItemForm({ ...itemForm, spice_level: e.target.value })}
                className="pos-input"
              >
                {Object.entries(SPICE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-pos-sm font-medium mb-1">Porsiyon Bilgisi</label>
              <input
                value={itemForm.portion_info}
                onChange={(e) => setItemForm({ ...itemForm, portion_info: e.target.value })}
                className="pos-input"
                placeholder="Ör: 250g"
              />
            </div>
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-1">Mutfak Notu</label>
            <textarea
              value={itemForm.kitchen_notes}
              onChange={(e) => setItemForm({ ...itemForm, kitchen_notes: e.target.value })}
              className="pos-input"
              rows={2}
              placeholder="Mutfak personeli için özel notlar"
            />
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-1">Görsel URL</label>
            <input
              value={itemForm.image_url}
              onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
              className="pos-input"
              placeholder="https://..."
            />
          </div>

          {modifierGroups.length > 0 && (
            <div>
              <label className="block text-pos-sm font-medium mb-1">Seçenek Grupları</label>
              <div className="flex flex-wrap gap-2">
                {modifierGroups.map((mg) => (
                  <button
                    key={mg.id}
                    onClick={() => {
                      const ids = itemForm.modifier_group_ids.includes(mg.id)
                        ? itemForm.modifier_group_ids.filter((id) => id !== mg.id)
                        : [...itemForm.modifier_group_ids, mg.id];
                      setItemForm({ ...itemForm, modifier_group_ids: ids });
                    }}
                    className={`pos-btn text-pos-xs px-3 py-1 min-h-[32px] ${
                      itemForm.modifier_group_ids.includes(mg.id)
                        ? 'bg-pos-primary text-white'
                        : 'bg-gray-100'
                    }`}
                  >
                    {mg.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button onClick={handleSaveItem} className="pos-btn-primary w-full mt-4">
            {editItem ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
