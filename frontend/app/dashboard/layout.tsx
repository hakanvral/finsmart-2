"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatInterface from '@/components/ChatInterface'; // Yeni oluşturduğumuz bileşen

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Chat açık/kapalı durumu layout seviyesinde tutuluyor
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="flex h-screen w-full font-sans bg-slate-50 overflow-hidden">
      {/* Sol Menü */}
      <Sidebar onOpenChat={() => setIsChatOpen(true)} />
      
      {/* Ana İçerik Alanı (Chat veya Sayfalar) */}
      <main className="flex-1 flex flex-col relative bg-slate-50 overflow-y-auto">
        {isChatOpen ? (
          <ChatInterface onClose={() => setIsChatOpen(false)} />
        ) : (
          children // app/dashboard/page.tsx veya diğer alt sayfalar burada render olur
        )}
      </main>
    </div>
  );
}