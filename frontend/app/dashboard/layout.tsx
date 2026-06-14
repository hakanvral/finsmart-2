"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import ChatModal from '@/components/ChatModal';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, tenantId } = useAuth();
  const router = useRouter();
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    // Sadece yükleme bittiyse ve kullanıcı giriş yapmadıysa yönlendir!
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  // Yükleme sırasında spinner göster, böylece ekran kilitlenmez
  if (loading) return <div className="h-screen bg-[#0B1120] flex items-center justify-center text-white">Yükleniyor...</div>;
  if (!isAuthenticated) return null; // Yönlendirme gerçekleşene kadar boş dön

  return (
    <div className="flex h-screen bg-[#0B1120]">
      <Sidebar onOpenChat={() => setIsChatOpen(true)} />
      <main className="flex-1 overflow-y-auto">{children}</main>
      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} tenantId={tenantId || ''} />
    </div>
  );
}