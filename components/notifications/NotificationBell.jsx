'use client';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '@/lib/api';

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const router = useRouter();
  const pathname = usePathname();

  const isAdmin = pathname.startsWith('/admin');
  const notifPath = isAdmin ? '/admin/notifications' : '/notifications';

  useEffect(() => {
    const fetch = async () => {
      try {
        const { count } = await api.get('/api/notifications/unread-count');
        setUnread(count);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <button
      onClick={() => router.push(notifPath)}
      style={{
        position: 'relative',
        background: pathname === notifPath ? '#fffbeb' : 'transparent',
        border: pathname === notifPath ? '1px solid #fde68a' : '1px solid transparent',
        borderRadius: 12,
        width: '100%',
        padding: '10px 12px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        transition: 'all 0.15s',
        fontFamily: 'inherit',
      }}
    >
      <span style={{ fontSize: 18, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20 }}>
        {unread > 0 && (
          <span style={{
            position: 'absolute',
            top: -6,
            right: -8,
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            width: 16,
            height: 16,
            fontSize: 9,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1.5px solid white',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </span>
      <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Notifications</span>
      {unread > 0 && (
        <span style={{ marginLeft: 'auto', background: '#ef4444', color: 'white', borderRadius: 8, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>
          {unread}
        </span>
      )}
    </button>
  );
}
