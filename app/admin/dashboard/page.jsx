'use client';
import { useState, useEffect } from 'react';
import { ConfigProvider, Spin } from 'antd';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const SERVICE_LABELS = { bath: 'Bath', haircut: 'Haircut', bath_haircut: 'Bath + Haircut' };

const STATS = [
  { key: 'total_customers',  label: 'Total Customers', abbr: 'Cu', color: '#6366f1', bg: '#eef2ff' },
  { key: 'boarding_today',   label: 'Boarding Today',  abbr: 'Bo', color: '#10b981', bg: '#ecfdf5' },
  { key: 'grooming_today',   label: 'Grooming Today',  abbr: 'Gr', color: '#f59e0b', bg: '#fffbeb' },
  { key: 'pending_boarding', label: 'Pending Approvals', abbr: 'Pn', color: '#ef4444', bg: '#fef2f2' },
  { key: 'total_boarding',   label: 'Total Boarding',  abbr: 'Bo', color: '#8b5cf6', bg: '#f5f3ff' },
  { key: 'total_grooming',   label: 'Total Grooming',  abbr: 'Gr', color: '#0ea5e9', bg: '#f0f9ff' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api.get('/api/admin/dashboard')
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <Spin size="large" />
    </div>
  );

  const today = dayjs().format('dddd, MMMM D');

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        .dash { font-family: 'DM Sans', sans-serif; }
        .stat-card { background: white; border-radius: 20px; padding: 22px 24px; border: 1px solid #f3f4f6; box-shadow: 0 2px 10px rgba(0,0,0,0.04); transition: all 0.2s; }
        .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #9ca3af; margin-bottom: 14px; }
        .activity-row { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid #f9fafb; }
        .activity-row:last-child { border-bottom: none; }
        .pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
        .quick-btn { background: white; border: 1.5px solid #f3f4f6; border-radius: 14px; padding: 16px 18px; cursor: pointer; display: flex; align-items: center; gap: 12px; transition: all 0.15s; font-family: 'DM Sans', sans-serif; width: 100%; text-align: left; }
        .quick-btn:hover { border-color: #f59e0b; background: #fffbeb; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(245,158,11,0.12); }
        .empty-state { text-align: center; padding: 32px 16px; color: #9ca3af; font-size: 13px; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="dash pb-10">

          {/* Header */}
          <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, color: '#9ca3af', fontWeight: 500, marginBottom: 4 }}>{today}</p>
              <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700, color: '#111827', fontFamily: 'Playfair Display, serif', lineHeight: 1.1 }}>
                Good morning, Admin
              </h1>
              <p style={{ margin: '6px 0 0', fontSize: 14, color: '#6b7280' }}>Here's what's happening at Cutz to Cuddlez today.</p>
            </div>
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 14, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              {stats?.pending_boarding > 0 ? (
                <>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block', boxShadow: '0 0 0 2px #fecaca' }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#b45309' }}>{stats.pending_boarding} boarding request{stats.pending_boarding !== 1 ? 's' : ''} need approval</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#065f46' }}>All caught up!</span>
                </>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, marginBottom: 32 }}>
            {STATS.map(s => (
              <div key={s.key} className="stat-card">
                <div style={{ width: 40, height: 40, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: s.color, marginBottom: 14 }}>
                  {s.abbr}
                </div>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em', lineHeight: 1 }}>{stats?.[s.key] ?? 0}</p>
                <p style={{ margin: '6px 0 0', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Lower section */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 20 }}>

            {/* Pending Boarding */}
            <div style={{ background: 'white', borderRadius: 20, padding: '24px', border: '1px solid #f3f4f6', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p className="section-title" style={{ margin: 0 }}>Pending Boarding</p>
                <button onClick={() => router.push('/admin/bookings/boarding')} style={{ background: 'none', border: 'none', fontSize: 12, color: '#f59e0b', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                  View all →
                </button>
              </div>
              {!stats?.recent_boarding?.length ? (
                <div className="empty-state">No pending approvals</div>
              ) : (
                stats.recent_boarding.map(b => (
                  <div key={b._id} className="activity-row">
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#b45309', flexShrink: 0 }}>Pet</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#111827' }}>{b.pet_id?.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>{b.user_id?.name} · {dayjs(b.start_date).format('MMM D')} → {dayjs(b.end_date).format('MMM D')}</p>
                    </div>
                    <span className="pill" style={{ background: '#fffbeb', color: '#b45309' }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
                      Waiting
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Recent Grooming */}
            <div style={{ background: 'white', borderRadius: 20, padding: '24px', border: '1px solid #f3f4f6', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p className="section-title" style={{ margin: 0 }}>Recent Grooming</p>
                <button onClick={() => router.push('/admin/bookings/grooming')} style={{ background: 'none', border: 'none', fontSize: 12, color: '#f59e0b', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                  View all →
                </button>
              </div>
              {!stats?.recent_grooming?.length ? (
                <div className="empty-state">No grooming bookings this week</div>
              ) : (
                stats.recent_grooming.map(g => (
                  <div key={g._id} className="activity-row">
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#6366f1', flexShrink: 0 }}>Gr</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#111827' }}>{g.pet_id?.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>
                        {SERVICE_LABELS[g.service_type]} · {dayjs(g.slot_id?.slot_date).format('MMM D')} {g.slot_id?.slot_time}
                      </p>
                    </div>
                    <span className="pill" style={{ background: '#f0fdf4', color: '#15803d' }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                      {g.status}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Quick Actions */}
            <div style={{ background: 'white', borderRadius: 20, padding: '24px', border: '1px solid #f3f4f6', boxShadow: '0 2px 10px rgba(0,0,0,0.04)' }}>
              <p className="section-title">Quick Actions</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Boarding Requests', sub: `${stats?.pending_boarding ?? 0} pending`, path: '/admin/bookings/boarding' },
                  { label: 'Grooming Schedule', sub: `${stats?.grooming_today ?? 0} today`, path: '/admin/bookings/grooming' },
                  { label: 'Manage Slots', sub: 'Add time slots', path: '/admin/slots' },
                  { label: 'Packages', sub: `${stats?.packages_sold ?? 0} sold`, path: '/admin/packages' },
                ].map(a => (
                  <button key={a.path} className="quick-btn" onClick={() => router.push(a.path)}>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#111827' }}>{a.label}</p>
                      <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{a.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </ConfigProvider>
    </>
  );
}
