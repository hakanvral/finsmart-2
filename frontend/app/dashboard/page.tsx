"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';

interface FinancialMetrics {
  totalRevenue: string;
  totalExpenses: string;
  netProfit: string;
  profitabilityMargin: string;
}

export default function DashboardPage() {
  const { tenantId } = useAuth();
  const router = useRouter();
  
  const [metrics, setMetrics] = useState<FinancialMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Backend'den dinamik metrikleri çekiyoruz
    if (tenantId) {
      fetch(`http://localhost:3001/api/dashboard/metrics?tenantId=${tenantId}`)
        .then(res => res.json())
        .then(data => {
          if (data.metrics) {
            setMetrics(data.metrics);
          }
        })
        .catch(err => console.error("Metrik veri çekme hatası:", err))
        .finally(() => setLoading(false));
    }
  }, [tenantId, router]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-[#0B1120] text-slate-400 flex items-center justify-center">
        Finansal metrikleriniz hesaplanıyor, lütfen bekleyin...
      </div>
    );
  }

  // Kar durumuna göre dinamik renk belirleme
  const isProfitPositive = metrics && parseFloat(metrics.netProfit) >= 0;

  return (
    <div className="flex-1 p-8 bg-[#0B1120] text-white overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div>
          <h2 className="text-2xl font-bold text-white">Finansal Özet Paneli</h2>
          <p className="text-sm text-slate-400">Şirketinize ait SQL verilerinden anlık hesaplanan CFO metrikleri.</p>
        </div>

        {/* METRİK KARTLARI GRUBU */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* 1. Toplam Gelir Kartı */}
          <div className="bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Toplam Gelir</p>
              <h3 className="text-2xl font-bold text-emerald-400">₺{metrics?.totalRevenue || '0.00'}</h3>
            </div>
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
              <TrendingUp size={24} />
            </div>
          </div>

          {/* 2. Toplam Gider Kartı */}
          <div className="bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Toplam Gider</p>
              <h3 className="text-2xl font-bold text-rose-400">₺{metrics?.totalExpenses || '0.00'}</h3>
            </div>
            <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-400">
              <TrendingDown size={24} />
            </div>
          </div>

          {/* 3. Net Kar/Zarar Kartı (Dinamik Renkli) */}
          <div className="bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Net Kar / Zarar</p>
              <h3 className={`text-2xl font-bold ${isProfitPositive ? 'text-blue-400' : 'text-red-400'}`}>
                {isProfitPositive ? '' : '-'}₺{Math.abs(parseFloat(metrics?.netProfit || '0')).toFixed(2)}
              </h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isProfitPositive ? 'bg-blue-500/10 text-blue-400' : 'bg-red-500/10 text-red-400'}`}>
              <DollarSign size={24} />
            </div>
          </div>

          {/* 4. Karlılık Oranı Oranı */}
          <div className="bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Karlılık Oranı</p>
              <h3 className="text-2xl font-bold text-cyan-400">{metrics?.profitabilityMargin || '0%'}</h3>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400">
              <PieChart size={24} />
            </div>
          </div>

        </div>

        {/* Grafikler veya Detaylı Tablolar İçin Alt Alan */}
        <div className="bg-[#0F172A] border border-slate-800 h-64 rounded-2xl shadow-xl flex items-center justify-center text-slate-600 text-sm">
          Ayrıntılı nakit akış grafiği yakında buraya entegre edilecek.
        </div>

      </div>
    </div>
  );
}