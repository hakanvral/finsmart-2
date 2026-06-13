'use client';

import { useState } from 'react';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [softwareType, setSoftwareType] = useState<string>('standart');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setMessage('');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    // Seçilen yazılım türünü de form verisine ekliyoruz
    formData.append('softwareType', softwareType);

    try {
      setStatus('loading');
      
      const response = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message);
      } else {
        setStatus('error');
        setMessage(data.error || 'Yükleme başarısız oldu.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Sunucu ile iletişim kurulamadı. Finsmart API (Port 3001) çalışıyor mu?');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mt-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Veri Yükleme ve Dönüştürme</h1>
        <p className="text-gray-500 text-sm">
          Kullandığınız muhasebe/ERP yazılımını seçin ve ham Excel/CSV dosyanızı yükleyin. 
          Finsmart formatı arka planda otomatik olarak normalleştirecektir.
        </p>
      </div>

      <form onSubmit={handleUpload} className="space-y-6">
        {/* 1. Adım: Yazılım Seçimi Dropdown */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">1. Muhasebe / ERP Yazılımı Seçin</label>
          <select
            value={softwareType}
            onChange={(e) => setSoftwareType(e.target.value)}
            className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
          >
            <option value="standart">Finsmart Standart </option>
            <option value="logo">Logo </option>
            <option value="luca">Luca </option>
            <option value="mikro">Mikro </option>
            <option value="sap">SAP </option>
            <option value="zirve">Zirve </option>
          </select>
        </div>

        {/* 2. Adım: Dosya Seçim Alanı */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">2. Dosyayı Yükleyin</label>
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-500 bg-gray-50 hover:bg-blue-50/10 transition-all cursor-pointer relative">
            <input
              type="file"
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="text-gray-500">
              <span className="text-blue-600 font-semibold">Bir dosya seçin</span> veya sürükleyip bırakın
              <p className="text-xs text-gray-400 mt-1">XLSX, XLS veya CSV (Maks. 50MB)</p>
            </div>
          </div>
          {file && (
            <p className="text-sm text-gray-600 bg-gray-100 p-2 rounded-lg inline-block font-medium">
              📁 Seçilen Dosya: {file.name}
            </p>
          )}
        </div>

        {/* Gönderim Butonu */}
        <button
          type="submit"
          disabled={!file || status === 'loading'}
          className={`w-full py-3.5 px-4 rounded-xl text-white font-semibold transition-all ${
            !file || status === 'loading'
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
          }`}
        >
          {status === 'loading' ? 'Akıllı CFO Verileri İşliyor...' : 'Verileri Yükle & Dönüştür'}
        </button>
      </form>

      {/* Durum Mesajları */}
      {status === 'success' && (
        <div className="mt-6 p-4 bg-green-50 text-green-800 text-sm rounded-xl border border-green-200 flex items-center gap-2">
          <span>✅</span>
          <p className="font-medium">{message}</p>
        </div>
      )}

      {status === 'error' && (
        <div className="mt-6 p-4 bg-red-50 text-red-800 text-sm rounded-xl border border-red-200 flex items-center gap-2">
          <span>❌</span>
          <p className="font-medium">{message}</p>
        </div>
      )}
    </div>
  );
}