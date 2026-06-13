import React from 'react';

export default function DashboardPage() {
  return (
    <div className="p-10">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Gösterge Paneli</h2>
      <p className="text-slate-500">Burada grafikler ve özetler yer alacak.</p>
      
      {/* İleride buraya grafik bileşenlerini (Recharts vb.) ekleyebilirsin */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
      </div>
    </div>
  );
}