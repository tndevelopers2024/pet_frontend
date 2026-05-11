'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import { getToken } from '@/lib/auth';
import { api } from '@/lib/api';

export default function CustomerLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) { router.replace('/login'); return; }
    api.get('/api/auth/me').catch(() => router.replace('/login'));
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar role="customer" />
      <div className="flex-1 h-screen overflow-y-auto">
        <div className="mx-auto p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
