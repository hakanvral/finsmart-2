"use client";
import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#0B1120] overflow-hidden">
      {/* Sidebar sadece burada, layout seviyesinde çağrılır */}
      <Sidebar onOpenChat={() => setIsChatOpen(!isChatOpen)} />
      
      {/* Sağ taraftaki içerik alanı (Sayfalar buraya yüklenir) */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}