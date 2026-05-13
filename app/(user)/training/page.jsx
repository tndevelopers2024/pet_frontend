'use client';
import { useState, useEffect } from 'react';
import { message, ConfigProvider } from 'antd';
import { api } from '@/lib/api';
import dayjs from 'dayjs';

const TRAINING_TYPES = [
  'Obedience Training',
  'Puppy Training',
  'Behavioral Correction',
  'Agility Training',
  'Advanced Commands',
  'Socialisation',
];

const STATUS = {
  requested: { label: 'Requested', dot: '#f59e0b', bg: '#fffbeb', text: '#b45309' },
  confirmed: { label: 'Confirmed', dot: '#22c55e', bg: '#f0fdf4', text: '#15803d' },
  active:    { label: 'Active',    dot: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8' },
  completed: { label: 'Completed', dot: '#94a3b8', bg: '#f8fafc', text: '#475569' },
  cancelled: { label: 'Cancelled', dot: '#f87171', bg: '#fef2f2', text: '#dc2626' },
};

function petAvatar(pet) {
  if (pet?.image_url) return pet.image_url;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pet?.name || 'pet')}&backgroundColor=fde68a&textColor=92400e&fontSize=40&fontWeight=700`;
}

export default function TrainingPage() {
  const [pets, setPets] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    pet_id: '', training_type: '', preferred_date: '', session_duration: '60 min', notes: '',
  });

  useEffect(() => {
    api.get('/api/pets').then(setPets).catch(() => {});
    api.get('/api/training').then(setBookings).catch(() => {});
  }, []);

  function setField(key, val) { setForm(f => ({ ...f, [key]: val })); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.pet_id || !form.training_type || !form.preferred_date) {
      message.warning('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const booking = await api.post('/api/training', form);
      const populated = { ...booking, pet_id: pets.find(p => p._id === form.pet_id) || { name: 'Pet' } };
      setBookings(b => [populated, ...b]);
      message.success('Training session requested!');
      setForm({ pet_id: '', training_type: '', preferred_date: '', session_duration: '60 min', notes: '' });
    } catch (err) {
      message.error(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id) {
    try {
      await api.delete(`/api/training/${id}`);
      setBookings(b => b.map(bk => bk._id === id ? { ...bk, status: 'cancelled' } : bk));
      message.success('Booking cancelled');
    } catch (err) {
      message.error(err.message || 'Failed to cancel');
    }
  }

  const active = bookings.filter(b => !['completed', 'cancelled'].includes(b.status));
  const past = bookings.filter(b => ['completed', 'cancelled'].includes(b.status));

  return (
    <>
      <style suppressHydrationWarning>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .tr-page { font-family: 'DM Sans', sans-serif; }
        .tr-input { height: 44px; border: 1.5px solid #e7e5e4; border-radius: 10px; padding: 0 14px; font-size: 14px; font-family: 'DM Sans',sans-serif; color: #1c1917; background: white; outline: none; width: 100%; transition: border-color 0.15s,box-shadow 0.15s; }
        .tr-input:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }
        .tr-select { height: 44px; border: 1.5px solid #e7e5e4; border-radius: 10px; padding: 0 14px; font-size: 14px; font-family: 'DM Sans',sans-serif; color: #1c1917; background: white; outline: none; width: 100%; appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' stroke='%23a8a29e' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; cursor: pointer; }
        .tr-select:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }
        .tr-textarea { border: 1.5px solid #e7e5e4; border-radius: 10px; padding: 12px 14px; font-size: 14px; font-family: 'DM Sans',sans-serif; color: #1c1917; background: white; outline: none; width: 100%; resize: vertical; transition: border-color 0.15s; }
        .tr-textarea:focus { border-color: #f59e0b; box-shadow: 0 0 0 3px #fef3c7; }
        .tr-label { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; display: block; }
        .tr-submit-btn { width: 100%; height: 50px; background: #f59e0b; border: none; border-radius: 12px; color: white; font-weight: 700; font-size: 15px; font-family: 'DM Sans',sans-serif; cursor: pointer; box-shadow: 0 4px 16px rgba(245,158,11,0.3); transition: all 0.2s; }
        .tr-submit-btn:hover:not(:disabled) { background: #d97706; transform: translateY(-1px); }
        .tr-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
        .tr-card { background: white; border-radius: 18px; padding: 20px 22px; border: 1px solid #f3f4f6; box-shadow: 0 2px 12px rgba(0,0,0,0.04); margin-bottom: 10px; }
        .tr-pill-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .tr-pill { display: inline-flex; align-items: center; gap: 5px; background: #f9fafb; border: 1px solid #f3f4f6; border-radius: 8px; padding: 3px 10px; font-size: 12px; color: #6b7280; font-weight: 500; }
        .duration-btn { padding: 8px 16px; border-radius: 8px; border: 1.5px solid #e7e5e4; background: white; font-size: 13px; font-weight: 600; color: #78716c; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; }
        .duration-btn.active { background: #fef3c7; border-color: #f59e0b; color: #b45309; }
        .type-chip { padding: 8px 16px; border-radius: 10px; border: 1.5px solid #e7e5e4; background: white; font-size: 13px; font-weight: 500; color: #78716c; cursor: pointer; font-family: 'DM Sans',sans-serif; transition: all 0.15s; }
        .type-chip.active { background: #fef3c7; border-color: #f59e0b; color: #b45309; font-weight: 600; }
        .type-chip:hover:not(.active) { border-color: #f59e0b; }
        .section-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #9ca3af; margin-bottom: 12px; }
      `}</style>

      <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 12, fontFamily: 'DM Sans, sans-serif' } }}>
        <div className="tr-page pb-12" style={{ background: 'linear-gradient(160deg,#faf7f2 0%,#f5f0e8 100%)', minHeight: 'calc(100vh - 64px)', borderRadius: 24, padding: 32 }}>

          {/* Header */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,#f59e0b,#d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🐕</div>
              <div>
                <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700, fontFamily: 'Cormorant Garamond,serif', color: '#1c1917', letterSpacing: '-0.01em', lineHeight: 1.1 }}>Pet Training</h1>
                <p style={{ margin: 0, fontSize: 14, color: '#78716c' }}>Professional training sessions tailored for your pet</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 24, alignItems: 'start' }}>

            {/* Booking Form */}
            <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: 24, padding: 28, boxShadow: '0 2px 24px rgba(0,0,0,0.06)', border: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, fontFamily: 'Cormorant Garamond,serif', color: '#1c1917' }}>Book a Session</h2>
                <p style={{ margin: 0, fontSize: 13, color: '#9ca3af' }}>We'll confirm your slot within 24 hours</p>
              </div>

              <div>
                <label className="tr-label">Select Pet <span style={{ color: '#f59e0b' }}>*</span></label>
                <select className="tr-select" value={form.pet_id} onChange={e => setField('pet_id', e.target.value)} required>
                  <option value="">Choose your pet</option>
                  {pets.map(p => <option key={p._id} value={p._id}>{p.name} {p.breed ? `· ${p.breed}` : ''}</option>)}
                </select>
                {pets.length === 0 && (
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: '#f59e0b' }}>Add a pet via Onboarding first</p>
                )}
              </div>

              <div>
                <label className="tr-label">Training Type <span style={{ color: '#f59e0b' }}>*</span></label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {TRAINING_TYPES.map(t => (
                    <button key={t} type="button" onClick={() => setField('training_type', t)} className={`type-chip ${form.training_type === t ? 'active' : ''}`}>{t}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tr-label">Preferred Date <span style={{ color: '#f59e0b' }}>*</span></label>
                <input
                  className="tr-input"
                  type="date"
                  value={form.preferred_date}
                  min={dayjs().add(1, 'day').format('YYYY-MM-DD')}
                  onChange={e => setField('preferred_date', e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="tr-label">Session Duration</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['30 min', '60 min', '90 min'].map(d => (
                    <button key={d} type="button" onClick={() => setField('session_duration', d)} className={`duration-btn ${form.session_duration === d ? 'active' : ''}`}>{d}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="tr-label">Notes</label>
                <textarea className="tr-textarea" rows={3} value={form.notes} onChange={e => setField('notes', e.target.value)} placeholder="Any specific concerns or goals for your pet..." />
              </div>

              <button type="submit" className="tr-submit-btn" disabled={loading}>
                {loading ? 'Requesting…' : 'Request Training Session'}
              </button>
            </form>

            {/* Bookings list */}
            <div>
              {/* Active */}
              <div style={{ marginBottom: 28 }}>
                <p className="section-label">Upcoming & Active ({active.length})</p>
                {active.length === 0 ? (
                  <div style={{ background: 'white', borderRadius: 18, padding: '40px 24px', textAlign: 'center', border: '1.5px dashed #e5e7eb' }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>🐕‍🦺</div>
                    <p style={{ color: '#9ca3af', fontSize: 14, margin: 0 }}>No upcoming training sessions</p>
                    <p style={{ color: '#d1d5db', fontSize: 12, margin: '4px 0 0' }}>Book your first session to get started</p>
                  </div>
                ) : active.map(b => <BookingCard key={b._id} booking={b} onCancel={handleCancel} />)}
              </div>

              {/* Past */}
              {past.length > 0 && (
                <div>
                  <p className="section-label">History ({past.length})</p>
                  {past.map(b => <BookingCard key={b._id} booking={b} onCancel={null} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      </ConfigProvider>
    </>
  );
}

function BookingCard({ booking: b, onCancel }) {
  const st = STATUS[b.status] || STATUS.requested;
  const pet = b.pet_id;
  return (
    <div className="tr-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={petAvatar(pet)} width={44} height={44} style={{ borderRadius: '50%', border: '2px solid #fde68a', objectFit: 'cover' }} alt={pet?.name} />
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#1c1917' }}>{pet?.name || 'Pet'}</p>
            {pet?.breed && <p style={{ margin: '1px 0 0', fontSize: 12, color: '#b45309', fontWeight: 600 }}>{pet.breed}</p>}
          </div>
        </div>
        <span className="status-pill" style={{ background: st.bg, color: st.text }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block' }} />
          {st.label}
        </span>
      </div>

      <div className="tr-pill-row" style={{ marginBottom: 10 }}>
        <span className="tr-pill" style={{ background: '#fef3c7', borderColor: '#fde68a', color: '#b45309', fontWeight: 600 }}>🎓 {b.training_type}</span>
        <span className="tr-pill">📅 {dayjs(b.preferred_date).format('MMM D, YYYY')}</span>
        <span className="tr-pill">⏱ {b.session_duration}</span>
      </div>

      {b.notes && (
        <p style={{ margin: '0 0 10px', fontSize: 12, color: '#78716c', fontStyle: 'italic', background: '#fafaf9', borderRadius: 8, padding: '8px 12px' }}>"{b.notes}"</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ margin: 0, fontSize: 11, color: '#d1d5db' }}>Booked {dayjs(b.createdAt).format('MMM D, YYYY')}</p>
        {onCancel && !['completed', 'cancelled'].includes(b.status) && (
          <button
            onClick={() => onCancel(b._id)}
            style={{ background: 'none', border: '1px solid #fee2e2', borderRadius: 8, padding: '4px 12px', fontSize: 12, color: '#dc2626', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', fontWeight: 600, transition: 'all 0.15s' }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
