import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      
      {/* Arka plan için hafif bir parlama efekti */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-3xl relative z-10">
        {/* Logo/İkon Alanı */}
        <div className="w-20 h-20 bg-blue-600/20 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-blue-500/20 shadow-[0_0_40px_rgba(59,130,246,0.2)]">
          <BarChart2 size={40} />
        </div>

        {/* Ana Başlık */}
        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tight leading-tight">
          FINSMART <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 text-4xl md:text-5xl">
            Yapay Zeka Destekli CFO'nuz
          </span>
        </h1>
        
        {/* Alt Açıklama */}
        <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Şirketinizin finansal verilerini saniyeler içinde analiz edin. Muhasebe kayıtlarınızı, nakit akışınızı ve kârlılığınızı doğal dil ile sorgulayın.
        </p>

        {/* Aksiyon Butonları (Yönlendirmeler) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/login" 
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 group shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
          >
            Sisteme Giriş Yap
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link 
            href="/register" 
            className="w-full sm:w-auto px-8 py-4 bg-slate-800/50 hover:bg-slate-700/80 text-white rounded-xl font-semibold transition-all border border-slate-700 hover:border-slate-500 backdrop-blur-sm"
          >
            Ücretsiz Hesap Oluştur
          </Link>
        </div>
      </div>

    </div>
  );
}