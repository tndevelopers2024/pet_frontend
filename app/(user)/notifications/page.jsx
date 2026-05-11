'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const TYPE_META = {
  boarding_requested: { icon: '', color: '#f59e0b', bg: '#fffbeb', label: 'Boarding' },
  boarding_approved:  { icon: '', color: '#22c55e', bg: '#f0fdf4', label: 'Boarding' },
  boarding_rejected:  { icon: '', color: '#ef4444', bg: '#fef2f2', label: 'Boarding' },
  grooming_booked:    { icon: '', color: '#6366f1', bg: '#eef2ff', label: 'Grooming' },
  grooming_cancelled: { icon: '', color: '#9ca3af', bg: '#f3f4f6', label: 'Grooming' },
};

const FILTERS = ['All', 'Unread', 'Boarding', 'Grooming'];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetch = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/notifications');
      setNotifications(data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  async function markRead(id) {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setNotifications(ns => ns.map(n => n._id === id ? { ...n, read: true } : n));
    } catch {}
  }

  async function markAllRead() {
    try {
      await api.patch('/api/notifications/mark-all-read');
      setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    } catch {}
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered = notifications.filter(n => {
    if (filter === 'Unread') return !n.read;
    if (filter === 'Boarding') return n.type.startsWith('boarding');
    if (filter === 'Grooming') return n.type.startsWith('grooming');
    return true;
  });

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .notif-page { font-family: 'DM Sans', sans-serif; }
        .filter-btn { border: 1.5px solid #e5e7eb; border-radius: 100px; padding: 6px 16px; font-size: 13px; font-weight: 500; cursor: pointer; background: white; color: #6b7280; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .filter-btn.active { background: #1c1917; border-color: #1c1917; color: white; font-weight: 600; }
        .filter-btn:hover:not(.active) { border-color: #f59e0b; color: #d97706; }
        .notif-card { position: relative; background: white; border-radius: 18px; border: 1px solid #f3f4f6; margin-bottom: 10px; overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; cursor: pointer; }
        .notif-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); transform: translateY(-1px); }
        .notif-card.unread { border-color: #fde68a; background: #fffdf7; }
        .mark-all-btn { background: none; border: 1.5px solid #f59e0b; border-radius: 10px; padding: 8px 18px; font-size: 13px; font-weight: 600; color: #d97706; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .mark-all-btn:hover { background: #f59e0b; color: white; }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .skeleton { background: linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 10px; }
      `}</style>

      <div className="notif-page pb-12">
        {/* Header */}
        <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#1c1917', fontFamily: 'Playfair Display, serif', lineHeight: 1.1 }}>
              Notifications
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: '#78716c' }}>
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'You\'re all caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllRead}>
              Mark all as read
            </button>
          )}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
              {f === 'Unread' && unreadCount > 0 && (
                <span style={{ marginLeft: 6, background: '#ef4444', color: 'white', borderRadius: '50%', width: 18, height: 18, fontSize: 10, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ background: 'white', borderRadius: 18, padding: '20px 24px', border: '1px solid #f3f4f6', display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 14, width: '40%' }} />
                  <div className="skeleton" style={{ height: 12, width: '70%' }} />
                  <div className="skeleton" style={{ height: 10, width: '20%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 24, padding: '80px 24px', textAlign: 'center', border: '1px solid #f3f4f6' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}></div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#1c1917' }}>
              {filter === 'Unread' ? 'No unread notifications' : 'No notifications yet'}
            </h3>
            <p style={{ margin: 0, color: '#9ca3af', fontSize: 14 }}>
              {filter === 'Unread' ? 'All caught up! Check back later.' : 'Activity from your bookings will appear here.'}
            </p>
          </div>
        ) : (
          <div style={{ maxWidth: 720 }}>
            {filtered.map(n => {
              const meta = TYPE_META[n.type] || { icon: '', color: '#6b7280', bg: '#f3f4f6', label: 'Update' };
              return (
                <div
                  key={n._id}
                  className={`notif-card ${!n.read ? 'unread' : ''}`}
                  onClick={() => !n.read && markRead(n._id)}
                >
                  <div style={{ padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    {/* Icon */}
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                      {meta.icon}
                    </div>

                    {/* Body */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: n.read ? 500 : 700, fontSize: 15, color: '#111827' }}>{n.title}</span>
                          <span style={{ background: meta.bg, color: meta.color, borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {meta.label}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                          <span style={{ fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap' }}>{dayjs(n.createdAt).fromNow()}</span>
                          {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block', flexShrink: 0 }} />}
                        </div>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>{n.message}</p>
                      <p style={{ margin: '6px 0 0', fontSize: 11, color: '#d1d5db' }}>{dayjs(n.createdAt).format('MMM D, YYYY · h:mm A')}</p>
                    </div>
                  </div>

                  {/* Unread left border accent */}
                  {!n.read && (
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: '#f59e0b', borderRadius: '18px 0 0 18px' }} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
