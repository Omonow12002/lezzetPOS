'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { loginWithPin, getRestaurants } from '@/app/actions/auth';

export default function LoginPage() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<{ id: string; name: string }[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string>('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRestaurants().then(setRestaurants);
  }, []);

  const handlePinInput = useCallback((digit: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + digit);
      setError('');
    }
  }, [pin]);

  const handleDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setPin('');
    setError('');
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!selectedRestaurant) {
      setError('Lütfen restoran seçin');
      return;
    }
    if (pin.length < 4) {
      setError('PIN en az 4 haneli olmalıdır');
      return;
    }

    setLoading(true);
    try {
      const result = await loginWithPin(selectedRestaurant, pin);
      if (result.error) {
        setError(result.error);
        setPin('');
      } else if (result.success) {
        if (result.role === 'mutfak') {
          router.push('/kitchen');
        } else {
          router.push('/pos');
        }
      }
    } catch {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  }, [selectedRestaurant, pin, router]);

  useEffect(() => {
    if (pin.length === 4 && selectedRestaurant) {
      handleSubmit();
    }
  }, [pin, selectedRestaurant, handleSubmit]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="pos-card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-pos-3xl font-bold text-pos-primary">lezzetPOS</h1>
          <p className="text-pos-text-secondary mt-2">Personel Girişi</p>
        </div>

        <div className="mb-6">
          <label className="block text-pos-sm font-medium text-pos-text-secondary mb-2">
            Restoran
          </label>
          <select
            value={selectedRestaurant}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
            className="pos-input"
          >
            <option value="">Restoran seçin...</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-pos-sm font-medium text-pos-text-secondary mb-2">
            PIN Kodu
          </label>
          <div className="flex justify-center gap-3 mb-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  i < pin.length
                    ? 'bg-pos-primary scale-110'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-pos-danger text-center text-pos-sm font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handlePinInput(digit)}
              disabled={loading}
              className="pos-btn-outline text-pos-2xl font-bold h-16"
            >
              {digit}
            </button>
          ))}
          <button
            onClick={handleClear}
            disabled={loading}
            className="pos-btn-ghost text-pos-sm font-semibold h-16 text-pos-danger"
          >
            Temizle
          </button>
          <button
            onClick={() => handlePinInput('0')}
            disabled={loading}
            className="pos-btn-outline text-pos-2xl font-bold h-16"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="pos-btn-ghost text-pos-xl h-16"
          >
            &#9003;
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || pin.length < 4 || !selectedRestaurant}
          className="pos-btn-primary w-full text-pos-lg"
        >
          {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>

        <div className="mt-6 text-center">
          <a
            href="/super-admin/login"
            className="text-pos-sm text-pos-text-secondary hover:text-pos-primary"
          >
            Platform Yönetici Girişi
          </a>
        </div>
      </div>
    </div>
  );
}
