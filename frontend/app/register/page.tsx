"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Kayıt başarısız.');

      login(data.user, data.token, data.tenant.id, data.tenant.name);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-500 mb-2">FINSMART</h1>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-2">Hemen Başlayın</h2>
          <p className="text-slate-400 mb-6 text-sm">Finsmart ile finansal verilerinizi AI ile yönetin.</p>
          
          {error && <p className="text-red-500 text-sm mb-4 bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{error}</p>}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Adınız</label>
                {/* value eklendi */}
                <input 
                  name="firstName" 
                  value={formData.firstName}
                  type="text" 
                  required 
                  onChange={handleChange} 
                  className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Soyadınız</label>
                {/* value eklendi */}
                <input 
                  name="lastName" 
                  value={formData.lastName}
                  type="text" 
                  required 
                  onChange={handleChange} 
                  className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-slate-400 mb-2">Şirket Adı</label>
              {/* value ve onChange eklendi */}
              <input 
                name="companyName" 
                value={formData.companyName}
                type="text" 
                required 
                onChange={handleChange}
                placeholder="Örn: Finsmart Teknoloji" 
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
            
            <div>
              <label className="block text-sm text-slate-400 mb-2">İş E-postası</label>
              {/* value ve onChange EKSİKTİ, eklendi! */}
              <input 
                name="email" 
                value={formData.email}
                type="email" 
                required 
                onChange={handleChange}
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Şifre Belirleyin</label>
              {/* value ve onChange EKSİKTİ, eklendi! */}
              <input 
                name="password" 
                value={formData.password}
                type="password" 
                required 
                onChange={handleChange}
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
              />
            </div>
            
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl mt-4 transition-all flex items-center justify-center gap-2 group disabled:opacity-50">
              {loading ? 'Hesap Oluşturuluyor...' : 'Hesabımı Oluştur'}
              {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-400 text-sm">
            Zaten üye misiniz?{' '}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">Giriş Yapın</Link>
          </p>
        </div>
      </div>
    </div>
  );
}