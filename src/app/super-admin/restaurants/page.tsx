'use client';

import { useState, useEffect, useCallback } from 'react';
import { getAllRestaurants, createRestaurant, updateRestaurant, createInitialStaffForRestaurant } from '@/app/actions/super-admin';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { Restaurant } from '@/types';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' });
  const [staffForm, setStaffForm] = useState({ restaurantId: '', name: '', pin: '' });
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [message, setMessage] = useState('');

  const loadData = useCallback(async () => {
    const data = await getAllRestaurants();
    setRestaurants(data as Restaurant[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    const result = await createRestaurant({
      name: form.name.trim(),
      address: form.address || undefined,
      phone: form.phone || undefined,
      email: form.email || undefined,
    });
    if (result.success) {
      setForm({ name: '', address: '', phone: '', email: '' });
      setShowForm(false);
      setMessage('Restoran başarıyla oluşturuldu');
      await loadData();

      if (result.restaurant) {
        setStaffForm({ restaurantId: result.restaurant.id, name: '', pin: '' });
        setShowStaffForm(true);
      }
    }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    await updateRestaurant(id, { is_active: !isActive });
    await loadData();
  };

  const handleCreateStaff = async () => {
    if (!staffForm.name.trim() || !staffForm.pin || staffForm.pin.length < 4) return;
    const result = await createInitialStaffForRestaurant(
      staffForm.restaurantId,
      staffForm.name.trim(),
      staffForm.pin
    );
    if (result.success) {
      setShowStaffForm(false);
      setStaffForm({ restaurantId: '', name: '', pin: '' });
      setMessage('Yönetici hesabı oluşturuldu');
    }
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Restoranlar</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold"
        >
          + Restoran Ekle
        </button>
      </div>

      {message && (
        <div className="mb-6 p-4 bg-green-900/50 border border-green-700 rounded-xl text-green-300">
          {message}
          <button onClick={() => setMessage('')} className="ml-4 text-green-500">×</button>
        </div>
      )}

      {showForm && (
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 mb-6">
          <h2 className="text-xl font-bold mb-4">Yeni Restoran</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="Restoran adı *" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="E-posta" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="Telefon" />
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="Adres" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreate} className="px-6 py-3 bg-green-600 hover:bg-green-500 rounded-xl font-semibold">
              Oluştur
            </button>
            <button onClick={() => setShowForm(false)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl">
              İptal
            </button>
          </div>
        </div>
      )}

      {showStaffForm && (
        <div className="bg-gray-800 rounded-2xl p-6 border border-yellow-700 mb-6">
          <h2 className="text-xl font-bold mb-4">Restoran Yöneticisi Oluştur</h2>
          <p className="text-gray-400 text-sm mb-4">Bu restoran için bir yönetici hesabı oluşturun.</p>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="Yönetici adı" />
            <input type="password" value={staffForm.pin} onChange={(e) => setStaffForm({ ...staffForm, pin: e.target.value })}
              className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white" placeholder="PIN (4-6 hane)" maxLength={6} />
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreateStaff} className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 rounded-xl font-semibold">
              Oluştur
            </button>
            <button onClick={() => setShowStaffForm(false)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl">
              Sonra
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {restaurants.map((r) => (
          <div key={r.id} className={`bg-gray-800 rounded-2xl p-6 border ${r.is_active ? 'border-gray-700' : 'border-red-800 opacity-60'}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-bold">{r.name}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${r.is_active ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                {r.is_active ? 'Aktif' : 'Pasif'}
              </span>
            </div>
            {r.email && <p className="text-gray-400 text-sm">{r.email}</p>}
            {r.phone && <p className="text-gray-400 text-sm">{r.phone}</p>}
            {r.address && <p className="text-gray-400 text-sm">{r.address}</p>}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleToggle(r.id, r.is_active)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold ${
                  r.is_active ? 'bg-red-900/50 hover:bg-red-900 text-red-300' : 'bg-green-900/50 hover:bg-green-900 text-green-300'
                }`}
              >
                {r.is_active ? 'Devre Dışı' : 'Aktif Et'}
              </button>
              <button
                onClick={() => {
                  setStaffForm({ restaurantId: r.id, name: '', pin: '' });
                  setShowStaffForm(true);
                }}
                className="flex-1 py-2 rounded-xl text-sm font-semibold bg-blue-900/50 hover:bg-blue-900 text-blue-300"
              >
                + Yönetici
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
