"use client";

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatModal({ isOpen, onClose, tenantId }: ChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Merhaba! Ben **Finsmart AI**. Şirketinizin finansal veritabanına bağlı uzman CFO yardımcınızım. "Geçen ay en yüksek gider kalemimiz neydi?" veya "Toplam gelirimiz ne kadar?" gibi sorular sorabilirsiniz. Size nasıl yardımcı olabilirim?',
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Yeni mesaj geldiğinde her zaman en alta kaydır
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !tenantId) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Backend'deki Ask Finsmart ajanımıza bağlanıyoruz
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content, tenantId: tenantId }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Bir hata oluştu.');

      const botMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: data.answer };
      setMessages((prev) => [...prev, botMessage]);
      
    } catch (error: any) {
      const errorMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: `❌ **Sistem Hatası:** ${error.message} \n\nLütfen backend (core-api) sunucusunun çalıştığından emin olun.` 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Arka plan karartması */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Chat Penceresi */}
      <div className="relative w-full max-w-3xl bg-[#0F172A] border border-slate-700 rounded-2xl shadow-2xl flex flex-col h-[80vh] animate-in fade-in zoom-in duration-200">
        
        {/* Üst Bar */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">Ask Finsmart</h2>
              <p className="text-xs text-blue-400 font-medium">Finansal Zeka Ajanı (Qwen2 7B)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Mesaj Alanı */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              {/* AI Avatarı (Solda) */}
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/50 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot size={18} className="text-blue-400" />
                </div>
              )}

              {/* Mesaj Balonu */}
              <div 
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-[#1E293B] border border-slate-700 text-slate-200 rounded-tl-none'
                }`}
              >
                {/* ReactMarkdown, modelden gelen kalın yazıları, tabloları vs. şık gösterir */}
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-semibold text-blue-300" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>

              {/* Kullanıcı Avatarı (Sağda) */}
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 mt-1">
                  <User size={18} className="text-slate-300" />
                </div>
              )}
            </div>
          ))}
          
          {/* Yükleniyor Animasyonu */}
          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/50 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot size={18} className="text-blue-400" />
              </div>
              <div className="bg-[#1E293B] border border-slate-700 rounded-2xl rounded-tl-none px-5 py-4 flex items-center gap-3 shadow-sm">
                <Loader2 className="animate-spin text-blue-500" size={18} />
                <span className="text-slate-400 text-sm animate-pulse">Finansal verileriniz analiz ediliyor...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Alanı */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 rounded-b-2xl">
          <form onSubmit={handleSend} className="relative flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Finansal sorularınızı sorun (Örn: En yüksek giderimiz hangisi?)..."
              className="w-full bg-[#0B1120] border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3.5 pr-14 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none max-h-32 min-h-[52px]"
              rows={1}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="absolute right-2 bottom-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-500">Yapay zeka hatalar yapabilir. Lütfen önemli finansal kararlar almadan önce verileri doğrulayın.</p>
          </div>
        </div>
      </div>
    </div>
  );
}