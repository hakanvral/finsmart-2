"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
  const { tenantId } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  if (!tenantId) {
    return <div className="min-h-screen bg-[#0B1120]" />; // Yüklenirken siyah ekran
  }

  // Sadece boş bir tuval döndürüyoruz. 
  // Not: Sidebar burada DEĞİL, app/dashboard/layout.tsx içinde olmalı.
  return (
    <div className="flex-1 p-8 bg-[#0B1120] text-white">
        {/* Tıklanan menüye göre içerikler (Özet Panel verileri vb.) buraya gelecek */}
    </div>
  );
}