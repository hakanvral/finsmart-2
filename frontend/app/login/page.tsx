"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Normalde burada e-posta/şifre doğrulaması (Auth) yapılır.
    // Şimdilik başarılı sayıp doğrudan Dashboard'a yönlendiriyoruz.
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-blue-500 mb-2">FINSMART</h1>
          <p className="text-slate-400">Yapay Zeka Destekli Finansal Yönetim</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Hesabınıza Giriş Yapın</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">İş E-postası</label>
              <input 
                type="email" 
                placeholder="isim@sirket.com"
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Şifre</label>
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                required
              />
            </div>
            
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group mt-2"
            >
              Giriş Yap
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-slate-400 text-sm">
              Henüz bir hesabınız yok mu?{' '}
              <Link href="/register" className="text-blue-400 hover:text-blue-300 font-medium">
                Ücretsiz Üye Olun
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}