'use client';
import { useState, useEffect } from 'react';
import { message, ConfigProvider } from 'antd';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const TRAINING_TYPES = [
  'Obedience Training', 'Puppy Training', 'Behavioral Correction',
  'Agility Training', 'Advanced Commands', 'Socialisation',
];
const DURATIONS = ['30 min', '60 min', '90 min'];

const STATUS = {
  requested: { label: 'Requested', dot: '#f59e0b', bg: '#fffbeb', text: '#b45309' },
  confirmed: { label: 'Confirmed', dot: '#22c55e', bg: '#f0fdf4', text: '#15803d' },
  active:    { label: 'Active',    dot: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8' },
  completed: { label: 'Completed', dot: '#94a3b8', bg: '#f8fafc', text: '#475569' },
  cancelled: { label: 'Cancelled', dot: '#f87171', bg: '#fef2f2', text: '#dc2626' },
};

const STATUS_FLOW = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled'],
  active:    ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const EMPTY_FORM = {
  user_id: '', pet_id: '', training_type: '', preferred_date: '',
  session_duration: '60 min', notes: '',
};

export default function AdminTrainingPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  // Add modal state
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [userPets, setUserPets] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/admin/training')
      .then(data => { setBookings(data); setLoading(false); })
      .catch(() => setLoading(false));
    api.get('/api/admin/users')
      .then(setUsers)
      .catch(() => {});
  }, []);

  function openModal() { setForm(EMPTY_FORM); setUserPets([]); setShowModal(true); }
  function closeModal() { setShowModal(false); }

  async function handleUserChange(userId) {
    setForm(f => ({ ...f, user_id: userId, pet_id: '' }));
    if (!userId) { setUserPets([]); return; }
    try {
      const data = await api.get(`/api/admin/users/${userId}`);
      setUserPets(data.pets || []);
    } catch { setUserPets([]); }
  }

  async function handleSave() {
    if (!form.user_id) { message.warning('Select a user'); return; }
    if (!form.pet_id) { message.warning('Select a pet'); return; }
    if (!form.training_type) { message.warning('Select a training type'); return; }
    if (!form.preferred_date) { message.warning('Select a preferred date'); return; }
    setSaving(true);
    try {
      const created = await api.post('/api/admin/training', form);
      setBookings(bs => [created, ...bs]);
      message.success('Training booking created');
      closeModal();
    } catch (err) {
      message.error(err.message || 'Failed to create booking');
    } finally {
      setSaving(false);
    }
  }

  const filtered = bookings.filter(b => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      b.user_id?.name?.toLowerCase().includes(q) ||
      b.user_id?.email?.toLowerCase().includes(q) ||
      b.pet_id?.name?.toLowerCase().includes(q) ||
      b.training_type?.toLowerCase().includes(q)
    );
  });

  async function handleStatusUpdate(id, newStatus) {
    setUpdating(id + newStatus);
    try {
      const updated = await api.put(`/api/admin/training/${id}/status`, { status: newStatus });
      setBookings(bs => bs.map(b => b._id === id ? { ...b, status: updated.status } : b));
      message.success(`Status updated to ${newStatus}`);
    } catch (err) {
      message.error(err.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  }

  const stats = [
    { label: 'Total Requests', value: bookings.length, color: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
    { label: 'Pending', value: bookings.filter(b => b.status === 'requested').length, color: '#fffbeb', border: '#fde68a', text: '#b45309' },
    { label: 'Active', value: bookings.filter(b => b.status === 'active').length, color: '#f0fdf4', border: '#bbf7d0', text: '#15803d' },
    { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, color: '#f8fafc', border: '#e2e8f0', text: '#475569' },
  ];

  const today = dayjs().format('YYYY-MM-DD');

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .at-page { font-family: 'DM Sans', sans-serif; }
        .at-search { width: 260px; height: 38px; border: 1.5px solid #e5e7eb; border-radius: 12px; padding: 0 14px; font-size: 13px; font-family: 'DM Sans',sans-serif; outline: none; transition: border-color 0.15s; background: white; }
        .at-search:focus { border-color: #f59e0b; }
        .at-filter { padding: 5px 14px; border-radius: 100px; border: 1.5px solid #e5e7eb; background: white; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s; color: #6b7280; font-family: 'DM Sans',sans-serif; }
        .at-filter.active { background: #f59e0b; border-color: #f59e0b; color: white; }
        .at-filter:hover:not(.active) { border-color: #f59e0b; color: #b45309; }
        .at-card { background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #f3f4f6; box-shadow: 0 1px 8px rgba(0,0,0,0.04); margin-bottom: 10px; }
        .status-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
        .info-chip { display: inline-flex; align-items: center; gap: 5px; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 3px 10px; font-size: 12px; color: #6b7280; font-weight: 500; }
        .action-btn { padding: 6px 14px; border-radius: 8px; border: 1.5px solid; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; }
        .skeleton { background: linear-gradient(90deg,#f3f4f6 25%,#e5e7eb 50%,#f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; height: 20px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .add-btn { display: inline-flex; align-items: center; gap: 7px; background: #f59e0b; border: none; border-radius: 12px; padding: 9px 20px; font-size: 13px; font-weight: 700; color: white; cursor: pointer; font-family: 'DM Sans',sans-serif; box-shadow: 0 3px 12px rgba(245,158,11,0.35); transition: all 0.15s; }
        .add-btn:hover { background: #d97706; box-shadow: 0 5px 18px rgba(245,158,11,0.4); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal { background: white; border-radius: 24px; padding: 32px; width: 100%; max-width: 520px; box-shadow: 0 24px 80px rgba(0,0,0,0.15); display: flex; flex-direction: column; gap: 20px; max-height: 90vh; overflow-y: auto; }
        .modal-title { margin: 0; font-size: 22px; font-weight: 800; color: #1c1917; }
        .modal-label { font-size: 12px; font-weight: 700; color: #44403c; margin-bottom: 6px; display: block; }
        .modal-input, .modal-select, .modal-textarea { width: 100%; border: 1.5px solid #e7e5e4; border-radius: 10px; padding: 10px 14px; font-size: 14px; font-family: 'DM Sans',sans-serif; color: #1c1917; background: #fafaf9; outline: none; transition: border-color 0.15s; }
        .modal-input:focus, .modal-select:focus, .modal-textarea:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }
        .modal-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' stroke='%23a8a29e' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; cursor: pointer; }
        .modal-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
        .modal-chip { padding: 7px 14px; border-radius: 8px; border: 1.5px solid #e7e5e4; background: white; font-size: 12px; font-weight: 600; color: #78716c; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; }
        .modal-chip.active { background: #fef3c7; border-color: #f59e0b; color: #b45309; }
        .modal-footer { display: flex; gap: 10px; justify-content: flex-end; padding-top: 4px; }
        .modal-cancel-btn { padding: 10px 22px; border-radius: 10px; border: 1.5px solid #e5e7eb; background: white; font-size: 13px; font-weight: 700; color: #6b7280; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; }
        .modal-cancel-btn:hover { border-color: #d1d5db; }
        .modal-save-btn { padding: 10px 28px; border-radius: 10px; border: none; background: #f59e0b; font-size: 13px; font-weight: 700; color: white; cursor: pointer; font-family: 'DM Sans',sans-serif; box-shadow: 0 3px 10px rgba(245,158,11,0.3); transition: all 0.15s; }
        .modal-save-btn:hover:not(:disabled) { background: #d97706; }
        .modal-save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b' } }}>
        <div className="at-page pb-12">

          {/* Header */}
          <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9ca3af' }}>Admin</p>
              <h1 style={{ margin: '4px 0 4px', fontSize: 28, fontWeight: 700, color: '#1c1917' }}>Training Bookings</h1>
              <p style={{ margin: 0, fontSize: 14, color: '#78716c' }}>{bookings.length} total request{bookings.length !== 1 ? 's' : ''}</p>
            </div>
            <button className="add-btn" onClick={openModal}>
              <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add Training
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: s.color, border: `1px solid ${s.border}`, borderRadius: 14, padding: '16px 18px' }}>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: s.text, lineHeight: 1 }}>{s.value}</p>
                <p style={{ margin: '3px 0 0', fontSize: 11, fontWeight: 600, color: s.text, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filter bar */}
          <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', padding: '12px 16px', marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
            <input className="at-search" placeholder="Search by name, pet, or type…" value={search} onChange={e => setSearch(e.target.value)} />
            <div style={{ width: 1, height: 26, background: '#f3f4f6' }} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['all', 'requested', 'confirmed', 'active', 'completed', 'cancelled'].map(s => (
                <button key={s} className={`at-filter ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                  {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, marginLeft: 'auto' }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {/* Booking cards */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ background: 'white', borderRadius: 18, padding: '20px 22px', border: '1px solid #f3f4f6' }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
                    <div style={{ flex: 1 }}>
                      <div className="skeleton" style={{ width: 140, marginBottom: 6 }} />
                      <div className="skeleton" style={{ width: 100 }} />
                    </div>
                  </div>
                  <div className="skeleton" style={{ width: '100%' }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ background: 'white', borderRadius: 18, padding: '60px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🐕‍🦺</div>
              <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>
                {search || statusFilter !== 'all' ? 'No bookings match these filters' : 'No training requests yet'}
              </p>
            </div>
          ) : filtered.map(b => {
            const st = STATUS[b.status] || STATUS.requested;
            const nextStatuses = STATUS_FLOW[b.status] || [];
            return (
              <div key={b._id} className="at-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 200 }}>
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(b.user_id?.name || 'U')}&backgroundColor=e0e7ff&textColor=3730a3&fontSize=40&fontWeight=700`}
                      width={44} height={44}
                      style={{ borderRadius: '50%', border: '2px solid #fde68a', flexShrink: 0 }}
                      alt={b.user_id?.name}
                    />
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{b.user_id?.name || '—'}</p>
                      <p style={{ margin: '1px 0 0', fontSize: 12, color: '#6b7280' }}>{b.user_id?.email}</p>
                    </div>
                  </div>
                  <span className="status-pill" style={{ background: st.bg, color: st.text }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
                    {st.label}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0 10px' }}>
                  <span className="info-chip" style={{ background: '#fef3c7', borderColor: '#fde68a', color: '#b45309', fontWeight: 700 }}>🎓 {b.training_type}</span>
                  {b.pet_id && <span className="info-chip">🐾 {b.pet_id.name}{b.pet_id.breed ? ` · ${b.pet_id.breed}` : ''}</span>}
                  <span className="info-chip">📅 {dayjs(b.preferred_date).format('MMM D, YYYY')}</span>
                  <span className="info-chip">⏱ {b.session_duration}</span>
                  <span className="info-chip">Requested {dayjs(b.createdAt).format('MMM D, YYYY')}</span>
                </div>

                {b.notes && (
                  <p style={{ margin: '0 0 12px', fontSize: 12, color: '#78716c', fontStyle: 'italic', background: '#fafaf9', borderRadius: 8, padding: '8px 12px' }}>"{b.notes}"</p>
                )}

                {nextStatuses.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {nextStatuses.map(ns => {
                      const isCancel = ns === 'cancelled';
                      const colors = isCancel
                        ? { border: '#fecaca', color: '#dc2626' }
                        : ns === 'completed'
                        ? { border: '#d1d5db', color: '#475569' }
                        : { border: '#fde68a', color: '#b45309' };
                      const isUpdating = updating === b._id + ns;
                      return (
                        <button
                          key={ns}
                          className="action-btn"
                          disabled={!!updating}
                          onClick={() => handleStatusUpdate(b._id, ns)}
                          style={{ borderColor: colors.border, color: colors.color, background: 'white', opacity: updating && !isUpdating ? 0.5 : 1 }}
                        >
                          {isUpdating ? '…' : ns === 'confirmed' ? 'Confirm' : ns === 'active' ? 'Mark Active' : ns === 'completed' ? 'Mark Completed' : 'Cancel'}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Training Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="modal-title">Add Training Booking</h2>
                <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: 20, color: '#9ca3af', cursor: 'pointer', padding: 4 }}>✕</button>
              </div>

              {/* User */}
              <div>
                <label className="modal-label">Customer <span style={{ color: '#f59e0b' }}>*</span></label>
                <select className="modal-select" value={form.user_id} onChange={e => handleUserChange(e.target.value)}>
                  <option value="">Select a customer</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} — {u.email}</option>
                  ))}
                </select>
              </div>

              {/* Pet */}
              <div>
                <label className="modal-label">Pet <span style={{ color: '#f59e0b' }}>*</span></label>
                <select className="modal-select" value={form.pet_id} onChange={e => setForm(f => ({ ...f, pet_id: e.target.value }))} disabled={!form.user_id}>
                  <option value="">{form.user_id ? 'Select a pet' : 'Select a customer first'}</option>
                  {userPets.map(p => (
                    <option key={p._id} value={p._id}>{p.name}{p.breed ? ` (${p.breed})` : ''}</option>
                  ))}
                </select>
              </div>

              {/* Training Type */}
              <div>
                <label className="modal-label">Training Type <span style={{ color: '#f59e0b' }}>*</span></label>
                <div className="modal-chip-row">
                  {TRAINING_TYPES.map(t => (
                    <button key={t} type="button" className={`modal-chip ${form.training_type === t ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, training_type: t }))}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="modal-label">Preferred Date <span style={{ color: '#f59e0b' }}>*</span></label>
                <input className="modal-input" type="date" min={today} value={form.preferred_date} onChange={e => setForm(f => ({ ...f, preferred_date: e.target.value }))} />
              </div>

              {/* Duration */}
              <div>
                <label className="modal-label">Session Duration</label>
                <div className="modal-chip-row">
                  {DURATIONS.map(d => (
                    <button key={d} type="button" className={`modal-chip ${form.session_duration === d ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, session_duration: d }))}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="modal-label">Notes</label>
                <textarea className="modal-textarea" rows={3} placeholder="Any special instructions…" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>

              <div className="modal-footer">
                <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
                <button className="modal-save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? 'Creating…' : 'Create Booking'}
                </button>
              </div>
            </div>
          </div>
        )}
      </ConfigProvider>
    </>
  );
}
