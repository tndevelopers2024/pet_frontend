'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [activityFilter, setActivityFilter] = useState('all');

  useEffect(() => {
    api.get('/api/admin/users').then(data => { setUsers(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = users
    .filter(u => {
      const q = search.toLowerCase();
      if (q && !u.name?.toLowerCase().includes(q) && !u.email?.toLowerCase().includes(q)) return false;
      if (activityFilter === 'has_pets' && !u.pet_count) return false;
      if (activityFilter === 'has_boarding' && !u.boarding_count) return false;
      if (activityFilter === 'has_grooming' && !u.grooming_count) return false;
      if (activityFilter === 'not_onboarded' && u.onboarding_complete) return false;
      if (activityFilter === 'new' && u.boarding_count === 0 && u.grooming_count === 0) return true;
      if (activityFilter === 'new') return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest')          return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest')          return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'name_az')         return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'name_za')         return (b.name || '').localeCompare(a.name || '');
      if (sortBy === 'most_boarding')   return (b.boarding_count || 0) - (a.boarding_count || 0);
      if (sortBy === 'most_grooming')   return (b.grooming_count || 0) - (a.grooming_count || 0);
      return 0;
    });

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .users-page { font-family: 'DM Sans', sans-serif; }
        .search-input { width: 240px; height: 38px; border: 1.5px solid #e5e7eb; border-radius: 12px; padding: 0 14px; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #374151; outline: none; transition: border-color 0.15s; background: white; }
        .search-input:focus { border-color: #f59e0b; }
        .filter-pill { padding: 5px 14px; border-radius: 100px; border: 1.5px solid #e5e7eb; background: white; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s; color: #6b7280; font-family: 'DM Sans', sans-serif; white-space: nowrap; }
        .filter-pill.active { background: #f59e0b; border-color: #f59e0b; color: white; }
        .filter-pill:hover:not(.active) { border-color: #f59e0b; color: #b45309; }
        .sort-select { height: 38px; padding: 0 10px; border: 1.5px solid #e5e7eb; border-radius: 10px; font-size: 13px; font-weight: 600; color: #374151; background: white; cursor: pointer; outline: none; font-family: 'DM Sans', sans-serif; }
        .sort-select:focus { border-color: #f59e0b; }
        .user-row { display: grid; grid-template-columns: 2fr 2fr 1fr 1fr 1fr 1fr; align-items: center; padding: 14px 20px; border-bottom: 1px solid #f3f4f6; transition: background 0.15s; cursor: pointer; }
        .user-row:last-child { border-bottom: none; }
        .user-row:hover { background: #fffbeb; }
        .stat-chip { display: inline-flex; align-items: center; gap: 5px; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 3px 10px; font-size: 12px; font-weight: 600; color: #374151; }
        .skeleton { background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; height: 20px; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>

      <div className="users-page pb-12">
        {/* Header */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Admin</p>
          <h1 style={{ margin: '4px 0 4px', fontSize: 28, fontWeight: 700, color: '#1c1917' }}>Users</h1>
          <p style={{ margin: 0, fontSize: 14, color: '#78716c' }}>{users.length} registered customer{users.length !== 1 ? 's' : ''}</p>
        </div>

        {/* Filter bar */}
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', padding: '12px 16px', marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
          <input className="search-input" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{ width: 1, height: 26, background: '#f3f4f6' }} />

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Filter</span>
            {[
              { value: 'all',          label: 'All' },
              { value: 'has_pets',       label: 'Has Pets' },
              { value: 'has_boarding',   label: 'Has Boarding' },
              { value: 'has_grooming',   label: 'Has Grooming' },
              { value: 'not_onboarded',  label: 'Not Onboarded' },
              { value: 'new',            label: 'No Bookings' },
            ].map(f => (
              <button key={f.value} className={`filter-pill ${activityFilter === f.value ? 'active' : ''}`} onClick={() => setActivityFilter(f.value)}>
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ width: 1, height: 26, background: '#f3f4f6' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Sort</span>
            <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name_az">Name A-Z</option>
              <option value="name_za">Name Z-A</option>
              <option value="most_boarding">Most Boarding</option>
              <option value="most_grooming">Most Grooming</option>
            </select>
          </div>

          <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Stats strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total Customers', value: users.length, color: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
            { label: 'Total Boarding', value: users.reduce((s, u) => s + (u.boarding_count || 0), 0), color: '#fffbeb', border: '#fde68a', text: '#b45309' },
            { label: 'Total Grooming', value: users.reduce((s, u) => s + (u.grooming_count || 0), 0), color: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
          ].map(s => (
            <div key={s.label} style={{ background: s.color, border: `1px solid ${s.border}`, borderRadius: 16, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div>
                <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: s.text, lineHeight: 1 }}>{s.value}</p>
                <p style={{ margin: '3px 0 0', fontSize: 11, fontWeight: 600, color: s.text, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid #f3f4f6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: '#fafaf9', borderBottom: '1px solid #f3f4f6' }}>
            {['Customer', 'Email', 'Joined', 'Pets', 'Boarding', 'Grooming'].map(h => (
              <span key={h} style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af' }}>{h}</span>
            ))}
          </div>

          {loading ? (
            <div style={{ padding: 24 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
                  {[1,2,3,4,5,6].map(j => <div key={j} className="skeleton" style={{ width: j === 1 ? 140 : j === 2 ? 180 : 60 }} />)}
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <div style={{ marginBottom: 10 }}></div>
              <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>{search || activityFilter !== 'all' ? 'No users match these filters' : 'No customers yet'}</p>
            </div>
          ) : (
            filtered.map(u => (
              <div key={u._id} className="user-row" onClick={() => router.push(`/admin/users/${u._id}`)}>
                {/* Name + avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name || u.email)}&backgroundColor=e0e7ff&textColor=3730a3&fontSize=40&fontWeight=700`}
                    width={38} height={38}
                    style={{ borderRadius: '50%', border: '2px solid #fde68a', flexShrink: 0 }}
                    alt={u.name}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#1c1917' }}>{u.name}</p>
                      <span style={{
                        display: 'inline-block',
                        background: u.onboarding_complete ? '#f0fdf4' : '#fef3c7',
                        color: u.onboarding_complete ? '#15803d' : '#b45309',
                        borderRadius: 100, padding: '1px 7px', fontSize: 10, fontWeight: 700,
                      }}>
                        {u.onboarding_complete ? '✓' : '⏳'}
                      </span>
                    </div>
                    {u.pet_count > 0 && (
                      <p style={{ margin: '1px 0 0', fontSize: 11, color: '#9ca3af' }}>
                        {u.pet_count} pet{u.pet_count !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>{u.email}</span>

                {/* Joined */}
                <span style={{ fontSize: 12, color: '#9ca3af' }}>{dayjs(u.createdAt).format('MMM D, YYYY')}</span>

                {/* Pets */}
                <span className="stat-chip" style={{ background: u.pet_count ? '#fef3c7' : '#f9fafb', color: u.pet_count ? '#b45309' : '#9ca3af', borderColor: u.pet_count ? '#fde68a' : '#f3f4f6' }}>
                  {u.pet_count} pet{u.pet_count !== 1 ? 's' : ''}
                </span>

                {/* Boarding */}
                <span className="stat-chip" style={{ background: u.boarding_count ? '#eff6ff' : '#f9fafb', color: u.boarding_count ? '#1d4ed8' : '#9ca3af', borderColor: u.boarding_count ? '#bfdbfe' : '#f3f4f6' }}>
                  {u.boarding_count}
                </span>

                {/* Grooming */}
                <span className="stat-chip" style={{ background: u.grooming_count ? '#f5f3ff' : '#f9fafb', color: u.grooming_count ? '#6d28d9' : '#9ca3af', borderColor: u.grooming_count ? '#ddd6fe' : '#f3f4f6' }}>
                  {u.grooming_count}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
