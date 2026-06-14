"use client";

import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileSpreadsheet, Clock, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function UploadPage() {
  const { tenantId, user } = useAuth();
  
  const [file, setFile] = useState<File | null>(null);
  const [softwareType, setSoftwareType] = useState('standart');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    if (!tenantId) return;
    try {
      const res = await fetch(`http://localhost:3001/api/upload/history?tenantId=${tenantId}`);
      const data = await res.json();
      if (res.ok) setHistory(data);
    } catch (err) {
      console.error("Geçmiş yüklenirken hata:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, [tenantId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError('');
      setMessage('');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !tenantId) {
      setError('Eksik bilgi. Lütfen dosya seçtiğinizden ve giriş yaptığınızdan emin olun.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('softwareType', softwareType);
    formData.append('tenantId', tenantId);
    
    // Güvenli kullanıcı ID kontrolü
    if (user && user.id) {
      formData.append('userId', user.id);
    }

    try {
      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setMessage('Dosya sisteme girdi. Tablodan takip edebilirsiniz.');
      setFile(null);
      fetchHistory(); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-8 bg-[#0B1120] text-white overflow-y-auto space-y-8">
      
      {/* ÜST BAŞLIK */}
      <div>
        <h2 className="text-2xl font-bold">Veri Yükleme ve Dosya Yönetimi</h2>
        <p className="text-sm text-slate-400">Şirket kasanıza yeni veri ekleyin ve geçmiş entegrasyonları izleyin.</p>
      </div>

      {/* 1. KISIM: YÜKLEME FORMU */}
      <div className="bg-[#0F172A] border border-slate-800 p-6 rounded-2xl shadow-xl max-w-4xl">
        <form onSubmit={handleUpload} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">1. Muhasebe / ERP Yazılımı Seçin</label>
            <select 
              value={softwareType} 
              onChange={(e) => setSoftwareType(e.target.value)}
              className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="standart">Finsmart Standart</option>
              <option value="luca">Luca</option>
              <option value="logo">Logo</option>
              <option value="mikro">Mikro</option>
              <option value="sap">SAP</option>
              <option value="zirve">Zirve</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">2. Dosyayı Yükleyin</label>
            <div className="border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center hover:bg-slate-800/50 transition-colors relative">
              <input 
                type="file" 
                accept=".xlsx, .xls, .csv" 
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center gap-3">
                <UploadCloud size={40} className="text-blue-500" />
                <p className="text-slate-300 font-medium">Bir dosya seçin veya sürükleyip bırakın</p>
                <p className="text-slate-500 text-xs">XLSX, XLS veya CSV</p>
              </div>
            </div>
          </div>

          {file && (
            <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="text-blue-400" size={20} />
                <span className="text-sm text-blue-200 truncate">{file.name}</span>
              </div>
              <button type="button" onClick={() => setFile(null)} className="text-slate-400 hover:text-red-400">✕</button>
            </div>
          )}

          {error && <div className="bg-red-500/10 text-red-400 p-4 rounded-xl flex items-center gap-3 text-sm"><AlertCircle size={18} /> {error}</div>}
          {message && <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl flex items-center gap-3 text-sm"><CheckCircle size={18} /> {message}</div>}

          <button type="submit" disabled={!file || loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50">
            {loading ? 'İşleniyor...' : 'Verileri Yükle & Dönüştür'}
          </button>
        </form>
      </div>

      {/* 2. KISIM: TABLO (Burası eksikti, şimdi kesinlikle eklendi) */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl shadow-xl max-w-4xl overflow-hidden mt-8">
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <h3 className="font-semibold text-slate-200 flex items-center gap-2">
            <Clock size={18} className="text-blue-500" /> Son Yükleme Aktivite Kayıtları
          </h3>
          <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full font-mono">
            {history.length} Belge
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
                  <td colSpan={5} className="p-8 text-center text-slate-500 text-xs">
                    Bu çalışma alanına henüz hiç Excel belgesi yüklenmedi. Tabloyu test etmek için yeni bir dosya yükleyin.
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
                        <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 border border-slate-700">
                          <UserIcon size={10} />
                        </div>
                        <span className="text-xs">{log.user?.firstName || 'Sistem'} {log.user?.lastName || ''}</span>
                      </div>
                    </td>
                    <td className="p-4 text-center font-mono font-semibold text-slate-300">
                      {log.status === 'PENDING' ? <span className="text-slate-500 text-xs animate-pulse">Sayılıyor...</span> : log.rowCount.toLocaleString('tr-TR')}
                    </td>
                    <td className="p-4 text-right">
                      {log.status === 'COMPLETED' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">İşlendi</span>}
                      {log.status === 'PENDING' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 animate-pulse">Kuyrukta</span>}
                      {log.status === 'FAILED' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400">Hata</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}