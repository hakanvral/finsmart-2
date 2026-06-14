"use client";

import React, { useState, useEffect } from 'react';
import { Clock, User as UserIcon, FileSpreadsheet } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function DosyalarPage() {
  const { tenantId } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!tenantId) return;
    try {
      const res = await fetch(`http://localhost:3001/api/upload/history?tenantId=${tenantId}`);
      const data = await res.json();
      if (res.ok) {
        setHistory(data);
      }
    } catch (err) {
      console.error("Geçmiş yüklenirken hata:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, [tenantId]);

  if (loading) return <div className="p-8 text-slate-400">Dosyalarınız yükleniyor...</div>;

  return (
    <div className="flex-1 p-8 bg-[#0B1120] text-white overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div>
          <h2 className="text-2xl font-bold">Şirket Veri Havuzu</h2>
          <p className="text-sm text-slate-400">Geçmişte sisteme yüklenen tüm ERP çıktıları ve işlenme durumları.</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2">
              <Clock size={18} className="text-blue-500" /> Tüm Yükleme Kayıtları
            </h3>
            <span className="text-xs bg-slate-800 text-slate-400 px-3 py-1 rounded-full font-mono">
              Toplam {history.length} Belge
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase bg-slate-900/20">
                  <th className="p-4">Belge Adı / ERP</th>
                  <th className="p-4">Yükleme Tarihi</th>
                  <th className="p-4">Yükleyen</th>
                  <th className="p-4 text-center">Satır Sayısı</th>
                  <th className="p-4 text-right">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
                      <FileSpreadsheet size={40} className="text-slate-700" />
                      <p>Sistemde henüz şirketiniz için yüklenmiş bir dosya bulunmuyor.</p>
                    </td>
                  </tr>
                ) : (
                  history.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-slate-200 max-w-xs truncate" title={log.fileName}>{log.fileName}</div>
                        <div className="text-xs text-blue-400 font-mono uppercase mt-0.5">{log.softwareType}</div>
                      </td>
                      <td className="p-4 text-slate-400 text-xs">
                        {new Date(log.createdAt).toLocaleString('tr-TR')}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-slate-300">
                          <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 border border-slate-700">
                            <UserIcon size={12} />
                          </div>
                          <span className="text-xs font-medium">{log.user?.firstName || 'Bilinmeyen'} {log.user?.lastName || ''}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center font-mono font-semibold text-slate-300">
                        {log.status === 'PENDING' ? <span className="text-slate-500 text-xs animate-pulse">İşleniyor...</span> : log.rowCount.toLocaleString('tr-TR')}
                      </td>
                      <td className="p-4 text-right">
                        {log.status === 'COMPLETED' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">İşlendi</span>}
                        {log.status === 'PENDING' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 animate-pulse">Kuyrukta</span>}
                        {log.status === 'FAILED' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400">Hata</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}