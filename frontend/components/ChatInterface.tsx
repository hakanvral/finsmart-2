"use client";

import React from 'react';
import { Sparkles, Bot, User, TrendingUp, Send } from 'lucide-react';

interface ChatInterfaceProps {
  onClose: () => void;
}

export default function ChatInterface({ onClose }: ChatInterfaceProps) {
  const suggestions = [
    "📉 Runway'im ne kadar?",
    "💡 Hangi giderlerimi kısabilirim?",
    "📊 MRR büyümem yeterli mi?",
    "🏦 Banka bakiyem güvende mi?",
    "📋 Investor update hazırla"
  ];

  return (
    <div className="flex flex-col h-full bg-[#0F172A]">
      {/* Chat Header */}
      <div className="p-6 border-b border-slate-800 bg-[#0B1120] flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={24} className="text-blue-400" />
            Ask Finsmart
          </h2>
          <p className="text-sm text-slate-400 mt-1">Finansal verinizi doğal dil ile sorgulayın</p>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-white bg-slate-800 px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Panele Dön
        </button>
      </div>

      {/* Mesajlaşma Alanı */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Asistan İlk Mesaj */}
        <div className="flex gap-4 max-w-3xl">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center flex-shrink-0">
            <Bot size={20} className="text-white" />
          </div>
          <div className="bg-[#1E293B] text-slate-200 p-4 rounded-2xl rounded-tl-none text-sm leading-relaxed border border-slate-700/50">
            Merhaba! Ben <strong>Ask Finsmart</strong> — şirketinizin finansal verilerine bağlı AI CFO asistanınız.<br/><br/>
            Muhasebe kayıtları, cashflow, P&L ve banka hareketlerinizi anlıyorum. Ne öğrenmek istersiniz?
          </div>
        </div>

        {/* Kullanıcı Mesajı */}
        <div className="flex gap-4 max-w-3xl ml-auto justify-end">
          <div className="bg-blue-600 text-white p-4 rounded-2xl rounded-tr-none text-sm leading-relaxed shadow-md">
            Bu ay neden giderlerim arttı?
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
            <User size={20} className="text-slate-300" />
          </div>
        </div>

        {/* Asistan Analiz Mesajı */}
        <div className="flex gap-4 max-w-3xl">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center flex-shrink-0">
            <Bot size={20} className="text-white" />
          </div>
          <div className="bg-[#1E293B] text-slate-200 p-4 rounded-2xl rounded-tl-none text-sm leading-relaxed border border-slate-700/50 w-full">
            Haziran giderleriniz geçen aya göre <span className="text-red-400 font-bold">%23 arttı</span>. Anomali tespitim 3 ana sürücü tespit etti:
            
            <div className="mt-4 bg-[#0F172A] border border-slate-700 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={16} className="text-blue-400" />
                <span className="font-semibold text-slate-300">GİDER ARTIŞ ANALİZİ — HAZİRAN</span>
              </div>
              <div className="h-24 bg-slate-800 rounded flex items-end p-2 gap-2">
                <div className="w-1/3 bg-blue-500/50 h-1/2 rounded-t"></div>
                <div className="w-1/3 bg-blue-500/70 h-3/4 rounded-t"></div>
                <div className="w-1/3 bg-red-500/80 h-full rounded-t"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Input Alanı */}
      <div className="p-6 bg-[#0B1120] border-t border-slate-800">
        <div className="flex flex-wrap gap-2 mb-4">
          {suggestions.map((s, i) => (
            <button key={i} className="px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
              {s}
            </button>
          ))}
        </div>
        
        <div className="relative flex items-center">
          <input 
            type="text" 
            placeholder="Finansal verilerinle ilgili bir soru sor..." 
            className="w-full bg-[#1E293B] border border-slate-700 text-white placeholder-slate-400 rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
          <button className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors">
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}