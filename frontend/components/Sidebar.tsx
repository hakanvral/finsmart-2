"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  TrendingUp, 
  BookOpen, 
  FileSpreadsheet, 
  UploadCloud, 
  Sparkles,
  LogOut,
  Files // <-- Yeni ikon eklendi
} from 'lucide-react';

interface SidebarProps {
  onOpenChat: () => void;
}

export default function Sidebar({ onOpenChat }: SidebarProps) {
  const pathname = usePathname();
  const { user, tenantName, logout } = useAuth();

  const initials = user?.firstName && user?.lastName 
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() 
    : '??';

  const menuItems = [
    { name: 'Özet Panel', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Kar/Zarar', href: '/dashboard/kar-zarar', icon: <TrendingUp size={20} /> },
    { name: 'Muavin', href: '/dashboard/muavin', icon: <BookOpen size={20} /> },
    { name: 'Yevmiye', href: '/dashboard/yevmiye', icon: <FileSpreadsheet size={20} /> },
  ];

  return (
    <div className="w-64 bg-[#0B1120] text-slate-300 flex flex-col shadow-xl z-10 h-screen shrink-0 border-r border-slate-800">
      
      {/* ÜST KISIM */}
      <div className="p-6 border-b border-slate-800/50 relative">
        <div className="flex items-center gap-3 mb-6">
           <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg flex-shrink-0">
             {initials}
           </div>
           <div className="overflow-hidden pr-6">
             <p className="text-sm font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
             <p className="text-xs text-slate-500 truncate">{tenantName || 'Yükleniyor...'}</p>
           </div>
           <button onClick={logout} className="absolute right-4 top-8 text-slate-500 hover:text-red-400 transition-colors" title="Çıkış Yap">
             <LogOut size={16} />
           </button>
        </div>
        <Link href="/dashboard" className="block">
          <h1 className="text-2xl font-bold text-blue-500 tracking-wide">FINSMART</h1>
        </Link>
      </div>

      {/* ORTA KISIM */}
      <div className="p-4 flex-1 flex flex-col overflow-y-auto">
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all text-sm font-medium ${
                  isActive ? 'bg-blue-600/20 text-blue-400' : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* VERİ YÖNETİMİ KISMI */}
          <div className="pt-4 mt-2 mb-4">
            <div className="h-px w-full bg-slate-800 mb-4"></div>
            <p className="text-xs font-semibold text-slate-500 mb-2 px-3 uppercase tracking-wider">Veri Yönetimi</p>
            
            {/* 1. Veri Yükle Butonu */}
            <Link 
              href="/upload"
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all text-sm font-medium mb-1 ${
                pathname === '/upload' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UploadCloud size={20} />
              <span>Veri Yükle</span>
            </Link>

            {/* 2. Dosyalar Butonu (YENİ) */}
            <Link 
              href="/dashboard/dosyalar"
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all text-sm font-medium ${
                pathname === '/dashboard/dosyalar' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Files size={20} />
              <span>Dosyalar</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* ALT KISIM */}
      <div className="p-4 bg-[#0f172a] border-t border-slate-800 mt-auto">
        <button 
          onClick={onOpenChat}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl p-3.5 flex items-center justify-center gap-2 font-semibold shadow-lg hover:scale-[1.02] transition-all"
        >
          <Sparkles size={18} className="text-white" />
          Ask Finsmart
        </button>
      </div>
    </div>
  );
}