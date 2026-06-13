"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext'; // <-- AuthContext eklendi
import { 
  LayoutDashboard, 
  TrendingUp, 
  BookOpen, 
  FileSpreadsheet, 
  UploadCloud, 
  Sparkles,
  LogOut // <-- Çıkış ikonu eklendi
} from 'lucide-react';

interface SidebarProps {
  onOpenChat: () => void;
}

export default function Sidebar({ onOpenChat }: SidebarProps) {
  const pathname = usePathname();
  // Kullanıcı ve Şirket verilerini Context'ten çekiyoruz
  const { user, tenantName, logout } = useAuth();

  // İsmin ve soyismin ilk harflerini dinamik alıyoruz (Örn: Hakan Vural -> HV)
 // İsmin ve soyismin ilk harflerini al, yoksa boş geçip patlamasını engelle
  const fName = user?.firstName || '';
  const lName = user?.lastName || '';
  const initials = (fName.charAt(0) + lName.charAt(0)).toUpperCase() || 'US'; 
  // 'US' -> User kelimesinin yedeği (eğer isim hiç gelmezse)

  const menuItems = [
    { name: 'Özet Panel', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Kar/Zarar', href: '/dashboard/kar-zarar', icon: <TrendingUp size={20} /> },
    { name: 'Muavin', href: '/dashboard/muavin', icon: <BookOpen size={20} /> },
    { name: 'Yevmiye', href: '/dashboard/yevmiye', icon: <FileSpreadsheet size={20} /> },
  ];

  return (
    <div className="w-64 bg-[#0B1120] text-slate-300 flex flex-col shadow-xl z-10 h-screen shrink-0 border-r border-slate-800">
      
      {/* ÜST KISIM: ŞİRKET, PROFİL VE LOGO */}
      <div className="p-6 border-b border-slate-800/50 relative">
        <div className="flex items-center gap-3 mb-6">
           <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20 flex-shrink-0">
             {initials}
           </div>
           <div className="overflow-hidden pr-6">
             {/* İsmi ve Şirketi Context'ten yazdırıyoruz */}
             <p className="text-sm font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
             <p className="text-xs text-slate-500 truncate">{tenantName || 'Yükleniyor...'}</p>
           </div>
           
           {/* Çıkış Yap Butonu */}
           <button 
             onClick={logout}
             className="absolute right-4 top-8 text-slate-500 hover:text-red-400 transition-colors"
             title="Çıkış Yap"
           >
             <LogOut size={16} />
           </button>
        </div>
        
        <Link href="/dashboard" className="block">
          <h1 className="text-2xl font-bold text-blue-500 tracking-wide">FINSMART</h1>
        </Link>
      </div>

      {/* ORTA KISIM: NAVİGASYON */}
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

          {/* Veri Yükle & Dönüştür */}
          <div className="pt-4 mt-2 mb-4">
            <div className="h-px w-full bg-slate-800 mb-4"></div>
            <p className="text-xs font-semibold text-slate-500 mb-2 px-3 uppercase tracking-wider">Veri Yönetimi</p>
            <Link 
              href="/upload"
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all text-sm font-medium border ${
                pathname === '/upload' 
                  ? 'bg-blue-600 text-white border-blue-500' 
                  : 'bg-blue-600/10 text-blue-400 border-blue-500/20 hover:bg-blue-600 hover:text-white'
              }`}
            >
              <UploadCloud size={20} />
              <span>Veri Yükle & Dönüştür</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* ALT KISIM: Ask Finsmart Butonu */}
      <div className="p-4 bg-[#0f172a] border-t border-slate-800 mt-auto">
        <button 
          onClick={onOpenChat}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl p-3.5 flex items-center justify-center gap-2 font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] transition-all"
        >
          <Sparkles size={18} className="text-white" />
          Ask Finsmart
        </button>
      </div>
      
    </div>
  );
}