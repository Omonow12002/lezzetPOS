import { useEffect, useState } from 'react'
import { useAuthStore } from '../../stores/authStore'
import { useMenuStore } from '../../stores/menuStore'
import type { MenuItem } from '../../types/database'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  Layers,
} from 'lucide-react'

export default function MenuManagementPage() {
  const { restaurant } = useAuthStore()
  const {
    categories,
    menuItems,
    modifierGroups,
    modifiers,
    fetchMenu,
    createCategory,
    updateCategory,
    deleteCategory,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    createModifierGroup,
    addModifier,
    deleteModifierGroup,
    deleteModifier,
  } = useMenuStore()

  const [tab, setTab] = useState<'items' | 'modifiers'>('items')
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [showItemForm, setShowItemForm] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [showModGroupForm, setShowModGroupForm] = useState(false)
  const [showModForm, setShowModForm] = useState<string | null>(null)
  const [itemForm, setItemForm] = useState({
    category_id: '',
    name: '',
    description: '',
    price: '',
    ingredients: '',
    allergens: '',
    spice_level: 0,
    portion_info: '',
    kitchen_note: '',
  })
  const [modGroupName, setModGroupName] = useState('')
  const [modName, setModName] = useState('')
  const [modPrice, setModPrice] = useState('')

  useEffect(() => {
    if (restaurant?.id) fetchMenu(restaurant.id)
  }, [restaurant?.id, fetchMenu])

  const handleAddCategory = async () => {
    if (!categoryName.trim() || !restaurant) return
    await createCategory(restaurant.id, categoryName.trim())
    setCategoryName('')
    setShowCategoryForm(false)
  }

  const handleUpdateCategory = async () => {
    if (!editingCategory || !categoryName.trim()) return
    await updateCategory(editingCategory, { name: categoryName.trim() })
    setCategoryName('')
    setEditingCategory(null)
  }

  const handleAddItem = async () => {
    if (!restaurant || !itemForm.name || !itemForm.category_id || !itemForm.price) return

    if (editingItem) {
      await updateMenuItem(editingItem.id, {
        ...itemForm,
        price: parseFloat(itemForm.price),
        spice_level: itemForm.spice_level,
        description: itemForm.description || null,
        ingredients: itemForm.ingredients || null,
        allergens: itemForm.allergens || null,
        portion_info: itemForm.portion_info || null,
        kitchen_note: itemForm.kitchen_note || null,
      })
    } else {
      await createMenuItem({
        restaurant_id: restaurant.id,
        category_id: itemForm.category_id,
        name: itemForm.name,
        price: parseFloat(itemForm.price),
        description: itemForm.description || null,
        image_url: null,
        ingredients: itemForm.ingredients || null,
        allergens: itemForm.allergens || null,
        spice_level: itemForm.spice_level,
        portion_info: itemForm.portion_info || null,
        kitchen_note: itemForm.kitchen_note || null,
        is_active: true,
        sort_order: 0,
      })
    }

    resetItemForm()
  }

  const resetItemForm = () => {
    setItemForm({
      category_id: '',
      name: '',
      description: '',
      price: '',
      ingredients: '',
      allergens: '',
      spice_level: 0,
      portion_info: '',
      kitchen_note: '',
    })
    setEditingItem(null)
    setShowItemForm(false)
  }

  const startEditItem = (item: MenuItem) => {
    setEditingItem(item)
    setItemForm({
      category_id: item.category_id,
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      ingredients: item.ingredients || '',
      allergens: item.allergens || '',
      spice_level: item.spice_level,
      portion_info: item.portion_info || '',
      kitchen_note: item.kitchen_note || '',
    })
    setShowItemForm(true)
  }

  const handleAddModGroup = async () => {
    if (!restaurant || !modGroupName.trim()) return
    await createModifierGroup(restaurant.id, modGroupName.trim(), [])
    setModGroupName('')
    setShowModGroupForm(false)
  }

  const handleAddMod = async (groupId: string) => {
    if (!modName.trim()) return
    await addModifier(groupId, modName.trim(), parseFloat(modPrice) || 0)
    setModName('')
    setModPrice('')
    setShowModForm(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Menü Yönetimi</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('items')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              tab === 'items'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Package className="w-4 h-4" />
            Ürünler
          </button>
          <button
            onClick={() => setTab('modifiers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              tab === 'modifiers'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Layers className="w-4 h-4" />
            Seçenekler
          </button>
        </div>
      </div>

      {tab === 'items' && (
        <div className="space-y-6">
          {/* Categories */}
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Kategoriler</h2>
              <button
                onClick={() => {
                  setShowCategoryForm(true)
                  setCategoryName('')
                  setEditingCategory(null)
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
              >
                <Plus className="w-4 h-4" />
                Ekle
              </button>
            </div>

            {(showCategoryForm || editingCategory) && (
              <div className="flex gap-2 mb-4 animate-fade-in">
                <input
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Kategori adı"
                  className="flex-1 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      editingCategory ? handleUpdateCategory() : handleAddCategory()
                    }
                  }}
                />
                <button
                  onClick={editingCategory ? handleUpdateCategory : handleAddCategory}
                  className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
                >
                  {editingCategory ? 'Güncelle' : 'Ekle'}
                </button>
                <button
                  onClick={() => {
                    setShowCategoryForm(false)
                    setEditingCategory(null)
                    setCategoryName('')
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-border"
                >
                  <span className="text-sm font-medium">{cat.name}</span>
                  <button
                    onClick={() => {
                      setEditingCategory(cat.id)
                      setCategoryName(cat.name)
                      setShowCategoryForm(false)
                    }}
                    className="p-1 hover:bg-gray-200 rounded"
                  >
                    <Pencil className="w-3 h-3 text-gray-500" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Bu kategori silinsin mi?')) deleteCategory(cat.id)
                    }}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Menu Items */}
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Ürünler</h2>
              <button
                onClick={() => {
                  resetItemForm()
                  setShowItemForm(true)
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
              >
                <Plus className="w-4 h-4" />
                Ürün Ekle
              </button>
            </div>

            {showItemForm && (
              <div className="bg-gray-50 rounded-xl p-4 mb-4 animate-fade-in space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Ürün Adı *
                    </label>
                    <input
                      value={itemForm.name}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, name: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Fiyat (₺) *
                    </label>
                    <input
                      type="number"
                      value={itemForm.price}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, price: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">
                    Kategori *
                  </label>
                  <select
                    value={itemForm.category_id}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, category_id: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Seçin</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">
                    Açıklama
                  </label>
                  <textarea
                    value={itemForm.description}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 h-16 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Malzemeler
                    </label>
                    <input
                      value={itemForm.ingredients}
                      onChange={(e) =>
                        setItemForm({
                          ...itemForm,
                          ingredients: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Alerjenler
                    </label>
                    <input
                      value={itemForm.allergens}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, allergens: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Acı Seviyesi (0-5)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={itemForm.spice_level}
                      onChange={(e) =>
                        setItemForm({
                          ...itemForm,
                          spice_level: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Porsiyon Bilgisi
                    </label>
                    <input
                      value={itemForm.portion_info}
                      onChange={(e) =>
                        setItemForm({
                          ...itemForm,
                          portion_info: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">
                      Mutfak Notu
                    </label>
                    <input
                      value={itemForm.kitchen_note}
                      onChange={(e) =>
                        setItemForm({
                          ...itemForm,
                          kitchen_note: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={resetItemForm}
                    className="px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleAddItem}
                    className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
                  >
                    {editingItem ? 'Güncelle' : 'Ekle'}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {categories.map((cat) => {
                const catItems = menuItems.filter(
                  (i) => i.category_id === cat.id
                )
                if (catItems.length === 0) return null
                return (
                  <div key={cat.id}>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mt-4 mb-2">
                      {cat.name}
                    </h3>
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-border transition-colors"
                      >
                        <div>
                          <div className="font-medium text-sm">
                            {item.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.description}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-primary">
                            ₺{Number(item.price).toFixed(2)}
                          </span>
                          <button
                            onClick={() => startEditItem(item)}
                            className="p-1.5 rounded hover:bg-gray-200"
                          >
                            <Pencil className="w-3.5 h-3.5 text-gray-500" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Bu ürün silinsin mi?'))
                                deleteMenuItem(item.id)
                            }}
                            className="p-1.5 rounded hover:bg-red-100"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'modifiers' && (
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Seçenek Grupları</h2>
            <button
              onClick={() => setShowModGroupForm(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark"
            >
              <Plus className="w-4 h-4" />
              Grup Ekle
            </button>
          </div>

          {showModGroupForm && (
            <div className="flex gap-2 mb-4 animate-fade-in">
              <input
                value={modGroupName}
                onChange={(e) => setModGroupName(e.target.value)}
                placeholder="Grup adı (ör: Ekstralar)"
                className="flex-1 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                autoFocus
              />
              <button
                onClick={handleAddModGroup}
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
              >
                Ekle
              </button>
              <button
                onClick={() => setShowModGroupForm(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-4">
            {modifierGroups.map((group) => {
              const groupMods = modifiers.filter(
                (m) => m.modifier_group_id === group.id
              )
              return (
                <div
                  key={group.id}
                  className="border border-border rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">
                      {group.name}
                    </h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setShowModForm(group.id)}
                        className="p-1.5 rounded hover:bg-gray-100"
                      >
                        <Plus className="w-4 h-4 text-gray-500" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Bu grup silinsin mi?'))
                            deleteModifierGroup(group.id)
                        }}
                        className="p-1.5 rounded hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>

                  {showModForm === group.id && (
                    <div className="flex gap-2 mb-3 animate-fade-in">
                      <input
                        value={modName}
                        onChange={(e) => setModName(e.target.value)}
                        placeholder="Seçenek adı"
                        className="flex-1 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        autoFocus
                      />
                      <input
                        type="number"
                        value={modPrice}
                        onChange={(e) => setModPrice(e.target.value)}
                        placeholder="Fiyat farkı"
                        className="w-28 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        onClick={() => handleAddMod(group.id)}
                        className="px-4 py-2 rounded-lg bg-primary text-white text-sm"
                      >
                        Ekle
                      </button>
                      <button
                        onClick={() => {
                          setShowModForm(null)
                          setModName('')
                          setModPrice('')
                        }}
                        className="p-2 rounded-lg hover:bg-gray-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    {groupMods.map((mod) => (
                      <div
                        key={mod.id}
                        className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50"
                      >
                        <span className="text-sm">{mod.name}</span>
                        <div className="flex items-center gap-2">
                          {Number(mod.price_delta) !== 0 && (
                            <span className="text-xs text-gray-500">
                              {Number(mod.price_delta) > 0 ? '+' : ''}₺
                              {Number(mod.price_delta).toFixed(2)}
                            </span>
                          )}
                          <button
                            onClick={() => {
                              if (confirm('Bu seçenek silinsin mi?'))
                                deleteModifier(mod.id)
                            }}
                            className="p-1 rounded hover:bg-red-100"
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {groupMods.length === 0 && (
                      <p className="text-sm text-gray-400 py-2">
                        Henüz seçenek eklenmemiş
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
