'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const TYPE_META = {
  boarding_requested: { abbr: 'Bo', color: '#f59e0b', bg: '#fffbeb', label: 'Boarding' },
  boarding_approved:  { abbr: 'Ok', color: '#22c55e', bg: '#f0fdf4', label: 'Boarding' },
  boarding_rejected:  { abbr: 'No', color: '#ef4444', bg: '#fef2f2', label: 'Boarding' },
  grooming_booked:    { abbr: 'Gr', color: '#6366f1', bg: '#eef2ff', label: 'Grooming' },
  grooming_cancelled: { abbr: 'Cx', color: '#9ca3af', bg: '#f3f4f6', label: 'Grooming' },
};

const FILTERS = ['All', 'Unread', 'Boarding', 'Grooming'];

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/notifications');
      setNotifications(data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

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
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        .anotif { font-family: 'DM Sans', sans-serif; }
        .filter-btn { border: 1.5px solid #e5e7eb; border-radius: 100px; padding: 6px 16px; font-size: 13px; font-weight: 500; cursor: pointer; background: white; color: #6b7280; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
        .filter-btn.active { background: #1c1917; border-color: #1c1917; color: white; font-weight: 600; }
        .filter-btn:hover:not(.active) { border-color: #f59e0b; color: #d97706; }
        .notif-row { background: white; border-radius: 16px; border: 1px solid #f3f4f6; margin-bottom: 8px; overflow: hidden; transition: box-shadow 0.15s; position: relative; cursor: pointer; }
        .notif-row:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.07); }
        .notif-row.unread { background: #fffdf7; border-color: #fde68a; }
        .mark-all-btn { background: none; border: 1.5px solid #f59e0b; border-radius: 10px; padding: 8px 18px; font-size: 13px; font-weight: 600; color: #d97706; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
        .mark-all-btn:hover { background: #f59e0b; color: white; }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .skeleton { background: linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 8px; }
      `}</style>

      <div className="anotif pb-10">
        {/* Header */}
        <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'white' }}>Ntf</div>
            <div>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: '#1c1917' }}>Notifications</h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#78716c' }}>
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
              </p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllRead}>Mark all as read</button>
          )}
        </div>

        {/* Stats strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total', value: notifications.length, abbr: 'All', color: '#6366f1', bg: '#eef2ff' },
            { label: 'Unread', value: unreadCount, abbr: 'New', color: '#ef4444', bg: '#fef2f2' },
            { label: 'Boarding', value: notifications.filter(n => n.type.startsWith('boarding')).length, abbr: 'Bo', color: '#f59e0b', bg: '#fffbeb' },
            { label: 'Grooming', value: notifications.filter(n => n.type.startsWith('grooming')).length, abbr: 'Gr', color: '#8b5cf6', bg: '#f5f3ff' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', borderRadius: 14, padding: '14px 18px', border: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: s.color, flexShrink: 0 }}>{s.abbr}</div>
              <div>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{s.value}</p>
                <p style={{ margin: '2px 0 0', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
              {f === 'Unread' && unreadCount > 0 && (
                <span style={{ marginLeft: 6, background: '#ef4444', color: 'white', borderRadius: '50%', width: 17, height: 17, fontSize: 10, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ background: 'white', borderRadius: 16, padding: '18px 22px', border: '1px solid #f3f4f6', display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 13, width: '35%' }} />
                  <div className="skeleton" style={{ height: 12, width: '60%' }} />
                  <div className="skeleton" style={{ height: 10, width: '18%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 20, padding: '70px 24px', textAlign: 'center', border: '1px solid #f3f4f6' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: '#1c1917' }}>
              {filter === 'Unread' ? 'All caught up!' : 'No notifications'}
            </h3>
            <p style={{ margin: 0, color: '#9ca3af', fontSize: 13 }}>
              {filter === 'Unread' ? 'No unread notifications right now.' : 'Customer activity will appear here.'}
            </p>
          </div>
        ) : (
          filtered.map(n => {
            const meta = TYPE_META[n.type] || { abbr: 'Up', color: '#6b7280', bg: '#f3f4f6', label: 'Update' };
            return (
              <div key={n._id} className={`notif-row ${!n.read ? 'unread' : ''}`} onClick={() => !n.read && markRead(n._id)}>
                {!n.read && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: '#f59e0b' }} />}
                <div style={{ padding: '16px 22px 16px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: meta.color, flexShrink: 0 }}>
                    {meta.abbr}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: n.read ? 500 : 700, fontSize: 14, color: '#111827' }}>{n.title}</span>
                        <span style={{ background: meta.bg, color: meta.color, borderRadius: 6, padding: '2px 8px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{meta.label}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span style={{ fontSize: 11, color: '#9ca3af' }}>{dayjs(n.createdAt).fromNow()}</span>
                        {!n.read && <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', flexShrink: 0 }} />}
                      </div>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>{n.message}</p>
                    <p style={{ margin: '4px 0 0', fontSize: 11, color: '#d1d5db' }}>{dayjs(n.createdAt).format('MMM D, YYYY · h:mm A')}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
