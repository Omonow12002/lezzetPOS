'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginSuperAdmin } from '@/app/actions/auth';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await loginSuperAdmin(email, password);
    if (result.error) {
      setError(result.error);
    } else {
      router.push('/super-admin');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="pos-card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-pos-3xl font-bold text-pos-primary">lezzetPOS</h1>
          <p className="text-pos-text-secondary mt-2">Platform Yönetici Girişi</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-pos-danger text-center text-pos-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-pos-sm font-medium mb-1">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pos-input"
              placeholder="admin@lezzetpos.com"
              required
            />
          </div>

          <div>
            <label className="block text-pos-sm font-medium mb-1">Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pos-input"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="pos-btn-primary w-full">
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <a href="/login" className="text-pos-sm text-pos-text-secondary hover:text-pos-primary">
            Personel Girişi
          </a>
        </div>
      </div>
    </div>
  );
}
