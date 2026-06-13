"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Kayıt işlemi yapıldıktan sonra giriş ekranına veya dashboard'a yönlendirilebilir.
    // Şimdilik kayıt başarılı varsayıp direkt dashboard'a alıyoruz.
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-500 mb-2">FINSMART</h1>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-2">Hemen Başlayın</h2>
          <p className="text-slate-400 mb-8 text-sm">Finsmart ile finansal verilerinizi AI ile yönetin.</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Adınız</label>
                <input type="text" required className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Soyadınız</label>
                <input type="text" required className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-slate-400 mb-2">Şirket Adı</label>
              <input type="text" required placeholder="Örn: Finsmart Teknoloji" className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
            </div>
            
            <div>
              <label className="block text-sm text-slate-400 mb-2">İş E-postası</label>
              <input type="email" required className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">Şifre Belirleyin</label>
              <input type="password" required className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
            </div>
            
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl mt-4 transition-all flex items-center justify-center gap-2 group"
            >
              Hesabımı Oluştur
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <p className="mt-6 text-center text-slate-400 text-sm">
            Zaten üye misiniz?{' '}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
              Giriş Yapın
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}